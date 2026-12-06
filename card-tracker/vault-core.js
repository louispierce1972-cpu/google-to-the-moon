/* ═══════════════════════════════════════════
 * VAULT CORE — pure helpers for Vault (tabs, paste parsing, URL detection, filtering)
 * ═══════════════════════════════════════════ */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.VaultCore = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const DEFAULT_TABS = [
        { id: 'proxy', name: 'Proxy' },
        { id: 'sms', name: 'SMS' },
        { id: 'services', name: 'Services' },
        { id: 'others', name: 'Others' },
    ];

    function uid(prefix) {
        return (prefix || 'v') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    }

    /**
     * If value looks like a domain or URL, return a safe https:// URL, otherwise null.
     */
    function normalizeUrl(raw) {
        const s = String(raw || '').trim();
        if (!s || /\s/.test(s)) return null;
        if (/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(s)) return s;
        if (/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9-]+)+(?::\d{1,5})?(?:\/[^\s]*)?$/i.test(s)) {
            return 'https://' + s;
        }
        return null;
    }

    function isEmailToken(s) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(String(s || '').trim());
    }

    function isUrlToken(s) {
        const t = String(s || '').trim();
        if (!t || isEmailToken(t)) return false;
        if (/^(https?:\/\/|www\.)/i.test(t)) return true;
        return !!normalizeUrl(t);
    }

    /**
     * Classify an array of tokens (in any order) into { service, login, password, note }.
     */
    function classifyTokens(tokens) {
        const list = (tokens || []).map(t => String(t || '').trim()).filter(Boolean);
        if (!list.length) return null;

        let service = '';
        let login = '';
        let password = '';
        const rest = [];

        // First pass: URL/domain and email
        const remaining = [];
        for (let i = 0; i < list.length; i++) {
            const tok = list[i];
            if (!service && isUrlToken(tok)) {
                service = tok;
            } else if (!login && isEmailToken(tok)) {
                login = tok;
            } else {
                remaining.push(tok);
            }
        }

        // Second pass: login / password / note from remaining tokens
        for (let i = 0; i < remaining.length; i++) {
            const tok = remaining[i];
            if (!login) login = tok;
            else if (!password) password = tok;
            else rest.push(tok);
        }

        if (!service && !login && !password) return null;
        return { service, login, password, note: rest.join(' ') };
    }

    /**
     * Split a single chaotic line into smart tokens without breaking https:// or host:port.
     */
    function tokenizeVaultLine(line) {
        const s = String(line || '').trim();
        if (!s) return [];

        // 1. Explicit delimiters: | ; \t
        if (/[|;\t]/.test(s)) {
            return s.split(/[|;\t]+/).map(p => p.trim()).filter(Boolean);
        }

        // 2. Colon-delimited (preserve http(s):// and host:port:user:pass)
        if (s.includes(':') && !/\s/.test(s)) {
            const urlPrefix = s.match(/^(https?:\/\/[^:]+(?::\d+)?):(.+)$/i);
            if (urlPrefix) {
                return [urlPrefix[1], ...urlPrefix[2].split(':')].map(p => p.trim()).filter(Boolean);
            }
            const parts = s.split(':').map(p => p.trim()).filter(Boolean);
            // host:port:user:pass -> merge host:port
            if (parts.length >= 4 && /^\d{2,5}$/.test(parts[1]) && normalizeUrl(parts[0] + ':' + parts[1])) {
                return [parts[0] + ':' + parts[1], parts[2], parts.slice(3).join(':')];
            }
            return parts;
        }

        // 3. Space-delimited (may contain embedded login:pass tokens)
        const spaceParts = s.split(/\s+/).filter(Boolean);
        const expanded = [];
        for (let i = 0; i < spaceParts.length; i++) {
            const p = spaceParts[i];
            if (p.includes(':') && !/^https?:\/\//i.test(p) && !isUrlToken(p)) {
                const sub = p.split(':').filter(Boolean);
                expanded.push(...sub);
            } else {
                expanded.push(p);
            }
        }
        return expanded;
    }

    const LABELED_KEY_RE = /^[^A-Za-z0-9\u0400-\u04FF]*([A-Za-z\u0400-\u04FF0-9 _.-]{2,20})\s*[:=]\s*(.+)$/;
    function mapLabeledKey(rawKey) {
        const k = String(rawKey || '').trim().toLowerCase();
        if (/^(url|site|website|domain|service|host|сервис|сайт)$/.test(k)) return 'service';
        if (/^(login|user|username|email|mail|account|логин|почта)$/.test(k)) return 'login';
        if (/^(pass|password|pwd|passw|пароль)$/.test(k)) return 'password';
        if (/^(note|notes|comment|desc|info|заметка)$/.test(k)) return 'note';
        return null;
    }

    /**
     * Parse one line of pasted credentials (backwards-compatible + chaotic tokens).
     */
    function parseVaultLine(raw) {
        const line = String(raw || '').trim();
        if (!line) return null;
        const lm = line.match(LABELED_KEY_RE);
        if (lm) {
            const mapped = mapLabeledKey(lm[1]);
            if (mapped) {
                const rec = { service: '', login: '', password: '', note: '' };
                rec[mapped] = lm[2].trim();
                return rec;
            }
        }
        const tokens = tokenizeVaultLine(line);
        if (tokens.length < 2 && !isUrlToken(tokens[0])) return null;
        return classifyTokens(tokens);
    }

    /**
     * Parse multi-line bulk text (chaotic lines and/or labeled blocks) into credential records.
     */
    function parseVaultPaste(raw) {
        const lines = String(raw || '').split(/\r?\n/);
        const out = [];
        let curBlock = null;

        const flushBlock = () => {
            if (curBlock && (curBlock.service || curBlock.login || curBlock.password || curBlock.note)) {
                out.push(curBlock);
            }
            curBlock = null;
        };

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) {
                flushBlock();
                continue;
            }
            const lm = line.match(LABELED_KEY_RE);
            const mapped = lm ? mapLabeledKey(lm[1]) : null;
            if (mapped) {
                if (!curBlock) curBlock = { service: '', login: '', password: '', note: '' };
                // Start a new record if this key already populated in current block
                if (curBlock[mapped]) {
                    flushBlock();
                    curBlock = { service: '', login: '', password: '', note: '' };
                }
                curBlock[mapped] = lm[2].trim();
                continue;
            }

            flushBlock();
            const tokens = tokenizeVaultLine(line);
            const item = classifyTokens(tokens);
            if (item && (item.service || item.login || item.password)) {
                out.push(item);
            }
        }
        flushBlock();
        return out;
    }

    /**
     * Move given row IDs to targetCatId without duplicating rows.
     */
    function moveVaultRows(rows, rowIds, targetCatId) {
        const idSet = new Set(Array.isArray(rowIds) ? rowIds : [rowIds]);
        if (!idSet.size || !targetCatId) return (rows || []).slice();
        const now = Date.now();
        return (rows || []).map(r => (idSet.has(r.id) ? { ...r, catId: targetCatId, updatedAt: now } : r));
    }

    function filterVaultRows(rows, opts) {
        const o = opts || {};
        const catId = o.catId || 'all';
        const q = String(o.query || '').trim().toLowerCase();
        const terms = q ? q.split(/\s+/).filter(Boolean) : [];
        return (rows || []).filter(r => {
            if (catId !== 'all' && r.catId !== catId) return false;
            if (!terms.length) return true;
            const hay = `${r.service || ''} ${r.login || ''} ${r.note || ''}`.toLowerCase();
            return terms.every(t => hay.includes(t));
        });
    }

    function selectRange(visibleIds, anchorId, targetId, existing) {
        const ids = visibleIds || [];
        const out = new Set(existing || []);
        const a = ids.indexOf(anchorId);
        const b = ids.indexOf(targetId);
        if (a === -1 || b === -1) {
            if (targetId) out.add(targetId);
            return Array.from(out);
        }
        const start = Math.min(a, b);
        const end = Math.max(a, b);
        for (let i = start; i <= end; i++) out.add(ids[i]);
        return Array.from(out);
    }

    return {
        DEFAULT_TABS,
        uid,
        normalizeUrl,
        parseVaultLine,
        parseVaultPaste,
        filterVaultRows,
        moveVaultRows,
        selectRange,
    };
});
