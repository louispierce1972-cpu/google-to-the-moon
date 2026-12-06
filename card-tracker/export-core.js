/* ═══════════════════════════════════════════
 * EXPORT CORE — pure data formatters for Card Tracker (no DOM).
 * Supports ONLY JSON and TXT across all sections.
 * ═══════════════════════════════════════════ */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ExportCore = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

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

    function minicToTxt(profiles, tabs) {
        const tabName = new Map((tabs || []).map(t => [t.id, t.name || t.id]));
        const out = [];
        (profiles || []).forEach(p => {
            const tName = tabName.get(p.tab) || p.tab || 'Main';
            const header = `[${tName}] ${p.name || 'Unnamed Profile'}${p.date ? ` (${p.date})` : ''}`;
            const cards = (p.cards || []).map(c => {
                const amts = Array.isArray(c.amounts) && c.amounts.length ? ` | $${c.amounts.join(', $')}` : '';
                const note = c.note ? ` - ${c.note}` : '';
                return `  ${c.number || ''} ${c.exp || ''} ${c.cvv || ''} [${String(c.status || 'wait').toUpperCase()}]${amts}${note}`.replace(/\s+/g, ' ').trim();
            });
            out.push(cards.length ? `${header}\n${cards.map(l => '  ' + l).join('\n')}` : header);
        });
        return out.join('\n\n');
    }

    function workspaceToTxt(records) {
        return (records || []).map(r => {
            const parts = [
                r.name || r.holder || r.profile || '',
                r.card || r.number || r.cardNumber || r.last4 || '',
                r.exp || r.expiry || '',
                r.cvv || '',
                r.brand || r.network || '',
                r.bank || '',
                r.country || r.geo || '',
                r.amount != null && r.amount !== '' ? `$${r.amount}` : '',
                r.status || '',
                r.note || r.notes || '',
            ].filter(Boolean);
            return parts.join(' | ');
        }).join('\n');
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

    function notesToTxt(tabs, folders) {
        const fMap = new Map((folders || []).map(f => [f.id, f.name || 'Folder']));
        return (tabs || []).map(t => {
            const fName = t.folderId && fMap.has(t.folderId) ? `[${fMap.get(t.folderId)}] ` : '';
            const body = plainHtml(t.content);
            return `=== ${fName}${t.title || 'Untitled'} ===\n${body}`;
        }).join('\n\n');
    }

    function binDbToTxt(merchants) {
        return (merchants || []).map(m => {
            const bins = (m.bins || []).map(b => `  ${b.bin || ''}${b.amount != null ? ` | ${b.amount} ${b.currency || ''}` : ''}`.trim());
            return `[${m.name || 'Merchant'}]\n${bins.map(l => '  ' + l).join('\n')}`;
        }).join('\n\n');
    }

    function vaultToTxt(rows, tabs) {
        const tMap = new Map((tabs || []).map(t => [t.id, t.name || t.id]));
        return (rows || []).map((r, i) => {
            const cat = r.catId && tMap.has(r.catId) ? `[${tMap.get(r.catId)}] ` : '';
            const cols = [r.service || '-', r.login || '-', r.password || '-', r.note || ''].filter(Boolean);
            return `${i + 1}. ${cat}${cols.join(' | ')}`;
        }).join('\n');
    }

    function projectToTxt(payload) {
        const sections = [];
        const ws = workspaceToTxt(payload.workspace);
        if (ws) sections.push(`# WORKSPACE\n\n${ws}`);
        const mn = minicToTxt(payload.minicBins, payload.minicTabs);
        if (mn) sections.push(`# MINIC\n\n${mn}`);
        const dc = docsToTxt(payload.docs);
        if (dc) sections.push(`# DOCUMENTS\n\n${dc}`);
        const nt = notesToTxt(payload.notesTabs, payload.notesFolders);
        if (nt) sections.push(`# NOTES\n\n${nt}`);
        const pr = notesToTxt(payload.promptsTabs);
        if (pr) sections.push(`# PROMPTS\n\n${pr}`);
        const vl = vaultToTxt(payload.vaultRows, payload.vaultTabs);
        if (vl) sections.push(`# VAULT\n\n${vl}`);
        const bdb = binDbToTxt(payload.binDbMerchants);
        if (bdb) sections.push(`# BIN DATABASE\n\n${bdb}`);
        return sections.join('\n\n==============================\n\n');
    }

    return {
        plainHtml, stampSlug,
        minicToTxt, workspaceToTxt, docsToTxt, notesToTxt, binDbToTxt, vaultToTxt, projectToTxt,
    };
});
