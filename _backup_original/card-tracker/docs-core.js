// Documents tab core: bulk parsing, address helpers, age, search highlight.
// Pure functions, no DOM. Works in browser (window.DocsCore) and Node (tests).
(function (root) {
    'use strict';

    const APT_KW = '(?:apt|apartment|unit|ste|suite|bldg|building|fl|floor|rm|room|lot|spc|space)';
    const APT_TAIL = new RegExp('^(.*?\\S)[\\s,]+(' + APT_KW + '\\.?(?:\\s+|\\s*#\\s*)[A-Za-z0-9-]+|#\\s*[A-Za-z0-9-]+)$', 'i');
    const APT_ONLY = new RegExp('^(?:' + APT_KW + '\\.?(?:\\s+|\\s*#\\s*)[A-Za-z0-9-]+|#\\s*[A-Za-z0-9-]+)$', 'i');
    const STATE_ZIP = /^([A-Za-z]{2})\s*,?\s*(\d{5})(?:[-\s]?\d{4})?$/;
    const LABEL = /^(first\s*name|name|surname|last\s*name|address|street|apt|apartment|city|state|zip|zip\s*code|dob|date\s*of\s*birth|birth\s*date|birthday)\s*[:=]\s*(.*)$/i;

    // splits "name: A surname: B" into two label pieces (label must follow whitespace)
    const INLINE_SPLIT = /\s+(?=(?:first\s*name|name|surname|last\s*name|address|street|apt|apartment|city|state|zip|zip\s*code|dob|date\s*of\s*birth|birth\s*date|birthday)\s*[:=])/i;

    function isCardLine(line) {
        if (/\d{10,19}\s*\|\s*\d{1,2}\s*\|\s*\d{2,4}/.test(line)) return true;
        if (/\d+\s*\|\s*\d+\s*\|\s*\d+/.test(line)) return true;
        const squeezed = line.replace(/(?<=\d)[ -](?=\d)/g, '');
        return /\d{13,19}/.test(squeezed);
    }

    function splitStreet(s) {
        const str = String(s || '').trim().replace(/\s+/g, ' ');
        const m = str.match(APT_TAIL);
        if (m) return { street: m[1].replace(/[,\s]+$/, ''), apartment: m[2].trim() };
        return { street: str, apartment: '' };
    }

    function parseAddress(addr) {
        const out = { street: '', apartment: '', city: '', state: '', zip: '' };
        const parts = String(addr || '').split(',').map(p => p.trim()).filter(Boolean);
        if (!parts.length) return out;
        let tail = parts[parts.length - 1].match(STATE_ZIP);
        let rest = parts;
        if (tail) {
            rest = parts.slice(0, -1);
        } else if (parts.length >= 2) {
            // "..., GA, 30274"
            const joined = parts.slice(-2).join(' ');
            tail = joined.match(STATE_ZIP);
            if (tail) rest = parts.slice(0, -2);
        }
        if (!tail) {
            const m = parts[parts.length - 1].match(/^(.*?)\s*\b([A-Za-z]{2})\s+(\d{5})(?:-\d{4})?$/);
            if (m) { tail = [null, m[2], m[3]]; rest = parts.slice(0, -1); if (m[1]) rest.push(m[1]); }
        }
        if (tail) { out.state = tail[1].toUpperCase(); out.zip = tail[2]; }
        if (tail && rest.length >= 2) { out.city = rest[rest.length - 1]; rest = rest.slice(0, -1); }
        if (!rest.length) return out;
        const first = splitStreet(rest[0]);
        out.street = first.street;
        out.apartment = first.apartment;
        if (!out.apartment && rest[1] && APT_ONLY.test(rest[1])) out.apartment = rest[1];
        return out;
    }

    function formatAddress(r, streetOverride) {
        const street = streetOverride !== undefined ? streetOverride : r.street;
        const line1 = [street, r.apartment].filter(Boolean).join(' ');
        const stZip = [r.state, r.zip].filter(Boolean).join(' ');
        return [line1, r.city, stZip].filter(Boolean).join(', ');
    }

    function parseDob(dob) {
        const s = String(dob || '').trim();
        let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
        let y, mo, d;
        if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; } else {
            m = s.match(/^(\d{1,2})([/.\-])(\d{1,2})\2(\d{4})$/);
            if (!m) return null;
            const a = +m[1], b = +m[3];
            y = +m[4];
            if (m[2] === '/' && a <= 12) { mo = a; d = b; } else { d = a; mo = b; }
            if (mo > 12 && d <= 12) { const t = mo; mo = d; d = t; }
        }
        if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
        return { y, mo, d };
    }

    function calcAge(dob, now) {
        const p = parseDob(dob);
        if (!p) return null;
        const t = now || new Date();
        let age = t.getFullYear() - p.y;
        const before = (t.getMonth() + 1 < p.mo) || (t.getMonth() + 1 === p.mo && t.getDate() < p.d);
        if (before) age--;
        return age >= 0 && age < 150 ? age : null;
    }

    function changeHouseNumber(street, rnd) {
        const m = String(street || '').match(/^(\d+)(\s+\S.*)$/);
        if (!m) return null;
        const random = rnd || Math.random;
        const orig = parseInt(m[1], 10);
        const len = m[1].length;
        const lo = len <= 1 ? 1 : Math.pow(10, len - 1);
        const hi = Math.max(Math.pow(10, len) - 1, 999);
        let n = lo + Math.floor(random() * (hi - lo + 1));
        if ((n % 2) !== (orig % 2)) n += (n + 1 <= hi) ? 1 : -1; // keep the same side of the street
        if (n === orig) n += (n + 2 <= hi) ? 2 : -2;
        if (n < 1) n = orig + 2;
        return n + m[2];
    }

    function escapeHtml(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function highlight(text, query) {
        const raw = String(text == null ? '' : text);
        const q = String(query || '').trim();
        if (!q) return escapeHtml(raw);
        const lower = raw.toLowerCase(), ql = q.toLowerCase();
        let out = '', i = 0, idx;
        while ((idx = lower.indexOf(ql, i)) !== -1) {
            out += escapeHtml(raw.slice(i, idx)) + '<mark class="dc-hl">' + escapeHtml(raw.slice(idx, idx + q.length)) + '</mark>';
            i = idx + q.length;
        }
        return out + escapeHtml(raw.slice(i));
    }

    function matches(r, query) {
        const q = String(query || '').trim().toLowerCase();
        if (!q) return true;
        return [r.firstName, r.lastName, r.street, r.apartment, r.city, r.state, r.zip, r.dob]
            .some(v => String(v || '').toLowerCase().includes(q))
            || (String(r.firstName || '') + ' ' + String(r.lastName || '')).toLowerCase().includes(q);
    }

    function emptyDraft() {
        return { firstName: '', lastName: '', addrRaw: '', street: '', apartment: '', city: '', state: '', zip: '', dob: '' };
    }

    function finalize(d) {
        const out = { ...d };
        if (d.addrRaw) {
            const a = parseAddress(d.addrRaw);
            ['street', 'apartment', 'city', 'state', 'zip'].forEach(k => { if (!out[k]) out[k] = a[k]; });
        } else if (out.street && !out.apartment) {
            const s = splitStreet(out.street);
            out.street = s.street; out.apartment = s.apartment;
        }
        out.zip = (String(out.zip).match(/\d{5}/) || [''])[0];
        out.state = String(out.state).toUpperCase().slice(0, 2);
        delete out.addrRaw;
        return out;
    }

    function parseBulk(text) {
        const records = [];
        let cur = emptyDraft();
        let has = false;
        const flush = () => {
            if (has && (cur.firstName || cur.lastName || cur.addrRaw || cur.street)) records.push(finalize(cur));
            cur = emptyDraft(); has = false;
        };
        const handleLine = (piece) => {
            let line = piece.trim();
            if (!line) return;
            const num = line.match(/^\d{1,5}[.)]\s*(.*)$/);
            if (num && (num[1] === '' || LABEL.test(num[1]))) { flush(); line = num[1]; if (!line) return; }
            const m = line.match(LABEL);
            if (m) {
                const key = m[1].toLowerCase().replace(/\s+/g, ''), val = m[2].trim();
                if (key === 'name' || key === 'firstname') { if (cur.firstName) flush(); cur.firstName = val; }
                else if (key === 'surname' || key === 'lastname') cur.lastName = val;
                else if (key === 'address') cur.addrRaw = val;
                else if (key === 'street') cur.street = val;
                else if (key === 'apt' || key === 'apartment') cur.apartment = val;
                else if (key === 'city') cur.city = val;
                else if (key === 'state') cur.state = val;
                else if (key === 'zip' || key === 'zipcode') cur.zip = val;
                else cur.dob = val;
                has = true;
            } else if (/,\s*[A-Za-z]{2}\s*,?\s*\d{5}/.test(line)) {
                cur.addrRaw = line; has = true;
            }
        };
        String(text || '').split(/\r?\n/).forEach(rawLine => {
            if (isCardLine(rawLine)) return;
            rawLine.trim().split(INLINE_SPLIT).forEach(handleLine);
        });
        flush();
        return records;
    }

    function labeledName(r) {
        return 'name: ' + (r.firstName || '') + ' surname: ' + (r.lastName || '');
    }

    function fullName(r) {
        return [r.firstName, r.lastName].filter(Boolean).join(' ');
    }

    // repairs names polluted with a literal "surname:" label (e.g. from older imports)
    function repairNames(r) {
        const m = String(r.firstName || '').match(/^(.*?)\s*\bsurname\s*[:=]\s*(.*)$/i);
        if (!m) return r;
        const last = r.lastName || m[2].trim();
        return { ...r, firstName: m[1].trim(), lastName: last, name: m[1].trim(), surname: last };
    }

    function withCounts(r) {
        if (typeof r.verifiedCount === 'number' && typeof r.suspendedCount === 'number') return r;
        return {
            ...r,
            verifiedCount: typeof r.verifiedCount === 'number' ? r.verifiedCount : (r.status === 'verified' ? 1 : 0),
            suspendedCount: typeof r.suspendedCount === 'number' ? r.suspendedCount : (r.status === 'suspended' ? 1 : 0),
        };
    }

    function normalizeRecord(r0) {
        return withCounts(repairNames(normalizeBase(r0)));
    }

    function bumpCount(r, kind, delta) {
        const key = kind === 'verified' ? 'verifiedCount' : 'suspendedCount';
        const next = { ...r, [key]: Math.max(0, (r[key] || 0) + delta) };
        next.status = next.verifiedCount > 0 ? 'verified' : (next.suspendedCount > 0 ? 'suspended' : '');
        return next;
    }

    function usage(r) { return (r.verifiedCount || 0) + (r.suspendedCount || 0); }

    function sortRecords(list, mode) {
        const keyOf = { least: usage, most: r => -usage(r), leastV: r => r.verifiedCount || 0 }[mode];
        if (!keyOf) return list.slice();
        return list.map((r, i) => ({ r, i, k: keyOf(r) })).sort((x, y) => (x.k - y.k) || (x.i - y.i)).map(x => x.r);
    }

    function normalizeBase(r) {
        if (r.firstName !== undefined && r.street !== undefined) return r;
        const a = parseAddress(r.address);
        const genStreet = r.genStreet !== undefined ? r.genStreet : (r.genAddress ? parseAddress(r.genAddress).street : '');
        return {
            ...r,
            firstName: r.firstName !== undefined ? r.firstName : (r.name || ''),
            lastName: r.lastName !== undefined ? r.lastName : (r.surname || ''),
            street: a.street, apartment: a.apartment, city: a.city, state: a.state, zip: a.zip,
            genStreet,
        };
    }

    function toStored(p) {
        return {
            firstName: p.firstName, lastName: p.lastName,
            street: p.street, apartment: p.apartment, city: p.city, state: p.state, zip: p.zip,
            dob: p.dob, genStreet: '',
            // legacy aliases keep Copy / Notes / bulk actions working
            name: p.firstName, surname: p.lastName, address: formatAddress(p),
        };
    }

    const api = { isCardLine, splitStreet, parseAddress, formatAddress, parseDob, calcAge, changeHouseNumber, highlight, matches, parseBulk, normalizeRecord, fullName, labeledName, bumpCount, sortRecords, usage, toStored, escapeHtml };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.DocsCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
