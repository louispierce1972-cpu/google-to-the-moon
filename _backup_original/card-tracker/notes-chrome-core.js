/* ═══════════════════════════════════════════
 * NOTES CHROME — pure logic (no DOM). UI lives in notes-chrome.js.
 * Tab shape (extra, optional fields on existing STATE.notesTabs items):
 *   open      false = closed in the tab bar but kept in the journal (undefined = open)
 *   pinned    pinned tabs are compact and always first in the bar
 *   folderId  journal folder id (null/undefined = root); folderName mirrors the name for portability
 * All functions are immutable: they return new arrays/objects.
 * ═══════════════════════════════════════════ */
(function (root, factory) {
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.NotesChromeCore = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const isOpen = t => !!t && t.open !== false;

    /** Tabs shown in the bar: pinned first, then the rest, each group keeps array order. */
    const barOrder = list => [
        ...list.filter(t => isOpen(t) && t.pinned),
        ...list.filter(t => isOpen(t) && !t.pinned),
    ];

    /** Moves `id` before/after `targetId`. Only inside the same pinned group; otherwise returns the same list. */
    function reorder(list, id, targetId, after) {
        const m = list.find(t => t.id === id);
        const t = list.find(x => x.id === targetId);
        if (!m || !t || m.id === t.id || !!m.pinned !== !!t.pinned) return list;
        const rest = list.filter(x => x.id !== id);
        let i = rest.findIndex(x => x.id === targetId);
        if (after) i++;
        rest.splice(i, 0, m);
        return rest;
    }

    /** Pin/unpin; the tab lands right after the pinned group. Pinning also opens the tab. */
    function togglePin(list, id) {
        const m = list.find(t => t.id === id);
        if (!m) return list;
        const pinned = !m.pinned;
        const upd = { ...m, pinned, ...(pinned ? { open: true } : {}) };
        const rest = list.filter(t => t.id !== id);
        let last = -1;
        rest.forEach((t, i) => { if (t.pinned && isOpen(t)) last = i; });
        rest.splice(last + 1, 0, upd);
        return rest;
    }

    /** Ids affected by "Close Other / Left / Right" — pinned tabs are never closed in bulk. */
    function closeSets(list, id) {
        const bar = barOrder(list);
        const i = bar.findIndex(t => t.id === id);
        const ids = arr => arr.filter(t => !t.pinned).map(t => t.id);
        if (i < 0) return { others: [], left: [], right: [] };
        return {
            others: ids(bar.filter(t => t.id !== id)),
            left: ids(bar.slice(0, i)),
            right: ids(bar.slice(i + 1)),
        };
    }

    const plainText = html => String(html == null ? '' : html)
        .replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
    const isEmpty = t => !!t && !/<img/i.test(t.content || '') && plainText(t.content).trim() === '';
    /** A never-written, never-renamed tab: closing it deletes it instead of cluttering the journal. */
    const isDisposable = t => isEmpty(t) && !t.customName;

    /** Neighbour (right first, then left) that stays open; '' when none. */
    function nextActive(list, closingIds, active) {
        const closing = new Set(closingIds);
        if (!closing.has(active)) return active;
        const bar = barOrder(list);
        const i = bar.findIndex(t => t.id === active);
        const cand = [...bar.slice(i + 1), ...bar.slice(0, Math.max(i, 0)).reverse()].find(t => !closing.has(t.id));
        return cand ? cand.id : '';
    }

    /** Closes tabs: disposable ones are deleted, the rest are only hidden from the bar. */
    function applyClose(list, closingIds) {
        const ids = new Set(closingIds);
        return list
            .filter(t => !(ids.has(t.id) && isDisposable(t)))
            .map(t => (ids.has(t.id) ? { ...t, open: false } : t));
    }

    const stamp = t => +(t.created || t.createdAt) || 0;

    /** { groups: Map(folderId → tabs), root: tabs } — each list newest first. Unknown folderIds fall to root. */
    function groupByFolder(list, folderIds) {
        const known = new Set(folderIds);
        const groups = new Map(folderIds.map(id => [id, []]));
        const root = [];
        list.forEach(t => (t.folderId && known.has(t.folderId) ? groups.get(t.folderId) : root).push(t));
        const byNew = (a, b) => stamp(b) - stamp(a);
        groups.forEach(g => g.sort(byNew));
        root.sort(byNew);
        return { groups, root };
    }

    /** Assign (or clear, with folder = null) a folder for the given ids. */
    function setFolder(list, ids, folder) {
        const set = new Set(ids);
        return list.map(t => (set.has(t.id)
            ? { ...t, folderId: folder ? folder.id : null, folderName: folder ? folder.name : null }
            : t));
    }

    /** One-time upgrade from the previous organizer: archived tabs → closed tabs inside an "Archive" folder. */
    function migrateArchived(list, archiveFolder) {
        let changed = 0;
        const tabs = list.map(t => {
            if (t && t.status === 'archived' && !t.folderId) {
                changed++;
                return { ...t, status: 'active', open: false, folderId: archiveFolder.id, folderName: archiveFolder.name };
            }
            return t;
        });
        return { tabs, changed };
    }

    /** Folders referenced by tabs but missing locally (e.g. synced from another browser) — recreated by name. */
    function missingFolders(list, folders) {
        const known = new Set(folders.map(f => f.id));
        const found = new Map();
        list.forEach(t => {
            if (t && t.folderId && !known.has(t.folderId) && !found.has(t.folderId)) {
                found.set(t.folderId, { id: t.folderId, name: t.folderName || 'Folder', collapsed: false });
            }
        });
        return [...found.values()];
    }

    /** Guarantees: ≥1 tab, a valid active tab, and the active tab is open. Returns { tabs, active, make }. */
    function normalize(list, active, makeBlank) {
        let tabs = list;
        if (!tabs.length) tabs = [makeBlank(tabs)];
        let act = tabs.find(t => t.id === active);
        if (!act) act = tabs.find(isOpen) || tabs[0];
        if (!isOpen(act)) tabs = tabs.map(t => (t.id === act.id ? { ...t, open: true } : t));
        return { tabs, active: act.id };
    }

    return {
        isOpen, barOrder, reorder, togglePin, closeSets, plainText, isEmpty, isDisposable,
        nextActive, applyClose, groupByFolder, setFolder, migrateArchived, missingFolders, normalize,
    };
});
