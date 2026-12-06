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

    /**
     * Parse one line of pasted credentials:
     * - "site | login | pass" or "site | login | pass | note"
     * - "login:pass"
     * - "site:login:pass" (when first token is a domain/URL without scheme, or after stripping scheme)
     */
    function parseVaultLine(raw) {
        const line = String(raw || '').trim();
        if (!line) return null;

        if (line.includes('|')) {
            const parts = line.split('|').map(p => p.trim());
            if (parts.length >= 3) {
                return {
                    service: parts[0] || '',
                    login: parts[1] || '',
                    password: parts[2] || '',
                    note: parts.slice(3).join(' | ').trim(),
                };
            }
            if (parts.length === 2) {
                return { service: '', login: parts[0] || '', password: parts[1] || '', note: '' };
            }
        }

        // Handle "https://site.com:login:pass" or "site.com:login:pass" or "login:pass"
        const urlPrefixMatch = line.match(/^(https?:\/\/[^:\s]+(?::\d+)?)\s*[:;]\s*(.+)$/i);
        if (urlPrefixMatch) {
            const rest = urlPrefixMatch[2].split(/[:;]/);
            if (rest.length >= 2) {
                return {
                    service: urlPrefixMatch[1].trim(),
                    login: rest[0].trim(),
                    password: rest.slice(1).join(':').trim(),
                    note: '',
                };
            }
        }

        if (line.includes(':') && !/^https?:\/\//i.test(line)) {
            const parts = line.split(':').map(p => p.trim());
            if (parts.length === 2 && parts[0] && parts[1]) {
                return { service: '', login: parts[0], password: parts[1], note: '' };
            }
            if (parts.length >= 3 && normalizeUrl(parts[0])) {
                return {
                    service: parts[0],
                    login: parts[1] || '',
                    password: parts.slice(2).join(':'),
                    note: '',
                };
            }
        }

        if (line.includes('\t')) {
            const cols = line.split('\t').map(p => p.trim());
            if (cols.length >= 3) {
                return {
                    service: cols[0] || '',
                    login: cols[1] || '',
                    password: cols[2] || '',
                    note: cols.slice(3).join(' ').trim(),
                };
            }
            if (cols.length === 2) {
                return { service: '', login: cols[0] || '', password: cols[1] || '', note: '' };
            }
        }

        return null;
    }

    /**
     * Parse multi-line paste text into array of credential objects.
     */
    function parseVaultPaste(raw) {
        const lines = String(raw || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const out = [];
        for (let i = 0; i < lines.length; i++) {
            const item = parseVaultLine(lines[i]);
            if (item && (item.service || item.login || item.password)) out.push(item);
        }
        return out;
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

    return {
        DEFAULT_TABS,
        uid,
        normalizeUrl,
        parseVaultLine,
        parseVaultPaste,
        filterVaultRows,
    };
});
