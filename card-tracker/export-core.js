/* ═══════════════════════════════════════════
 * EXPORT CORE — pure data formatters for Card Tracker (no DOM).
 * Supports JSON, CSV, Markdown (.md), and Plain Text (.txt).
 * ═══════════════════════════════════════════ */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ExportCore = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    function csvCell(v) {
        const s = v == null ? '' : String(v);
        return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }

    function toCsv(headers, rows) {
        const lines = [headers.map(csvCell).join(',')];
        for (let i = 0; i < rows.length; i++) lines.push(rows[i].map(csvCell).join(','));
        return lines.join('\r\n');
    }

    function plainHtml(html) {
        return String(html == null ? '' : html)
            .replace(/<br\s*\/?>|<\/?(?:div|p|li|tr)\b[^>]*>/gi, '\n')
            .replace(/<[^>]*>/g, '')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    }

    function stampSlug(d) {
        const dt = d || new Date();
        const pad = n => String(n).padStart(2, '0');
        return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}_${pad(dt.getHours())}-${pad(dt.getMinutes())}`;
    }

    const MINIC_HEADERS = ['Tab', 'Profile', 'Card Number', 'Exp', 'CVV', 'Status', 'Charges', 'Total ($)', 'Note', 'Date'];

    function minicToRows(profiles, tabs) {
        const tabName = new Map((tabs || []).map(t => [t.id, t.name || t.id]));
        const rows = [];
        (profiles || []).forEach(p => {
            const tName = tabName.get(p.tab) || p.tab || 'Main';
            const cards = p.cards || [];
            if (!cards.length) {
                rows.push([tName, p.name || '', '', '', '', '', '', '', '', p.date || '']);
                return;
            }
            cards.forEach(c => {
                const amts = Array.isArray(c.amounts) ? c.amounts : [];
                const total = amts.reduce((s, a) => s + (parseFloat(a) || 0), 0);
                rows.push([
                    tName,
                    p.name || '',
                    c.number || '',
                    c.exp || '',
                    c.cvv || '',
                    c.status || 'wait',
                    amts.join(' | '),
                    amts.length ? total.toFixed(2) : '',
                    c.note || '',
                    c.date || p.date || '',
                ]);
            });
        });
        return rows;
    }

    const WORKSPACE_HEADERS = ['Name', 'Card', 'Exp', 'CVV', 'Brand', 'Bank', 'Type', 'Country', 'Amount', 'Status', 'Date', 'Note'];

    function workspaceToRows(records) {
        return (records || []).map(r => [
            r.name || r.holder || r.profile || '',
            r.card || r.number || r.cardNumber || r.last4 || '',
            r.exp || r.expiry || '',
            r.cvv || '',
            r.brand || r.network || '',
            r.bank || '',
            r.type || '',
            r.country || r.geo || '',
            r.amount != null ? r.amount : '',
            r.status || '',
            r.date || r.createdAt || '',
            r.note || r.notes || '',
        ]);
    }

    const DOCS_HEADERS = ['Full Name', 'Address', 'City', 'State', 'ZIP', 'DOB', 'Country', 'Verified', 'Suspended', 'Note'];

    function docsToRows(docs) {
        return (docs || []).map(d => [
            d.fullName || d.name || '',
            d.address || d.street || '',
            d.city || '',
            d.state || '',
            d.zip || d.postal || '',
            d.dob || '',
            d.country || '',
            d.verified ? 'yes' : 'no',
            d.suspended ? 'yes' : 'no',
            d.note || '',
        ]);
    }

    function docsToTxt(docs) {
        return (docs || []).map(d => [
            d.fullName || d.name || 'Unnamed',
            [d.address || d.street, d.city, d.state, d.zip || d.postal, d.country].filter(Boolean).join(', '),
            d.dob ? `DOB: ${d.dob}` : '',
            d.ssn ? `SSN: ${d.ssn}` : '',
            d.note ? `Note: ${d.note}` : '',
        ].filter(Boolean).join('\n')).join('\n\n---\n\n');
    }

    function notesToMarkdown(tabs, folders) {
        const fMap = new Map((folders || []).map(f => [f.id, f.name || 'Folder']));
        const groups = new Map();
        const unfiled = [];
        (tabs || []).forEach(t => {
            if (t.folderId && fMap.has(t.folderId)) {
                if (!groups.has(t.folderId)) groups.set(t.folderId, []);
                groups.get(t.folderId).push(t);
            } else {
                unfiled.push(t);
            }
        });
        const parts = [];
        const pushNote = (t, headingPrefix) => {
            const body = plainHtml(t.content);
            parts.push(`${headingPrefix} ${t.title || 'Untitled'}\n\n${body || '_Empty_'}`);
        };
        groups.forEach((list, fid) => {
            parts.push(`## ${fMap.get(fid)}`);
            list.forEach(t => pushNote(t, '###'));
        });
        if (unfiled.length) {
            if (groups.size) parts.push('## Unfiled');
            unfiled.forEach(t => pushNote(t, groups.size ? '###' : '##'));
        }
        return parts.join('\n\n');
    }

    function notesToTxt(tabs) {
        return (tabs || []).map(t => `=== ${t.title || 'Untitled'} ===\n${plainHtml(t.content)}`).join('\n\n');
    }

    const BINDB_HEADERS = ['Merchant', 'BIN', 'Amount', 'Currency'];

    function binDbToRows(merchants) {
        const rows = [];
        (merchants || []).forEach(m => {
            (m.bins || []).forEach(b => rows.push([m.name || '', b.bin || '', b.amount != null ? b.amount : '', b.currency || '']));
        });
        return rows;
    }

    return {
        toCsv, plainHtml, stampSlug,
        MINIC_HEADERS, minicToRows,
        WORKSPACE_HEADERS, workspaceToRows,
        DOCS_HEADERS, docsToRows, docsToTxt,
        notesToMarkdown, notesToTxt,
        BINDB_HEADERS, binDbToRows,
    };
});
