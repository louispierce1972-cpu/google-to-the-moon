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
    const scopeNotes = (list, scope) => (!scope || scope === 'all' ? list : list.filter(t => t.folderId === scope));

    const barOrder = (list, scope) => {
        const src = scopeNotes(list, scope);
        return [
            ...src.filter(t => isOpen(t) && t.pinned),
            ...src.filter(t => isOpen(t) && !t.pinned),
        ];
    };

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
        .replace(/<br\s*\/?>|<\/?(?:div|p|li|tr)\b[^>]*>/gi, '\n').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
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

    /**
     * Journal display order inside one group: notes with a manual `order` (set by drag & drop) follow it;
     * notes without one (new / never dragged) stay on top, newest first.
     */
    function byDisplay(a, b) {
        const ha = Number.isFinite(a.order), hb = Number.isFinite(b.order);
        if (!ha && !hb) return stamp(b) - stamp(a);
        if (!ha) return -1;
        if (!hb) return 1;
        return a.order - b.order;
    }

    /** { groups: Map(folderId → tabs), root: tabs } — each list in display order. Unknown folderIds fall to root. */
    function groupByFolder(list, folderIds) {
        const known = new Set(folderIds);
        const groups = new Map(folderIds.map(id => [id, []]));
        const root = [];
        list.forEach(t => (t.folderId && known.has(t.folderId) ? groups.get(t.folderId) : root).push(t));
        groups.forEach(g => g.sort(byDisplay));
        root.sort(byDisplay);
        return { groups, root };
    }

    /**
     * Drag & drop result: move `ids` into `folder` (null = root) at the position of `anchorId`
     * (before it, or after it when `after`); no anchor → end of the target group.
     * Moving notes keep their relative display order. Rewrites `order` for the whole target group.
     */
    function placeNotes(list, ids, folder, anchorId, after, folderIds) {
        const moving = new Set(ids);
        const fid = folder ? folder.id : null;
        const g = groupByFolder(list, folderIds);
        const display = [...folderIds.flatMap(id => g.groups.get(id) || []), ...g.root];
        const movingOrdered = display.filter(t => moving.has(t.id));
        const target = (fid ? g.groups.get(fid) || [] : g.root).filter(t => !moving.has(t.id));
        let idx = anchorId ? target.findIndex(t => t.id === anchorId) : -1;
        idx = idx < 0 ? target.length : idx + (after ? 1 : 0);
        const seq = [...target.slice(0, idx), ...movingOrdered, ...target.slice(idx)];
        const pos = new Map(seq.map((t, i) => [t.id, i]));
        return list.map(t => {
            if (moving.has(t.id)) return { ...t, folderId: fid, folderName: folder ? folder.name : null, order: pos.get(t.id) };
            if (pos.has(t.id) && t.order !== pos.get(t.id)) return { ...t, order: pos.get(t.id) };
            return t;
        });
    }

    /** Reorder folder definitions: put `id` before/after `targetId`. Returns the same array on a no-op. */
    function moveFolder(folders, id, targetId, after) {
        if (id === targetId) return folders;
        const m = folders.find(f => f.id === id);
        if (!m || !folders.some(f => f.id === targetId)) return folders;
        const rest = folders.filter(f => f.id !== id);
        const i = rest.findIndex(f => f.id === targetId) + (after ? 1 : 0);
        return [...rest.slice(0, i), m, ...rest.slice(i)];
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

    /** Flat list of note IDs currently visible in the Journal (single folder if scoped, else expanded folders + root). */
    function visibleNoteIds(list, folders, scope) {
        const g = groupByFolder(list, folders.map(f => f.id));
        if (scope && scope !== 'all') return (g.groups.get(scope) || []).map(t => t.id);
        const out = [];
        folders.forEach(f => { if (!f.collapsed) (g.groups.get(f.id) || []).forEach(t => out.push(t.id)); });
        g.root.forEach(t => out.push(t.id));
        return out;
    }

    /** Inclusive slice of `visibleIds` between `anchorId` and `targetId`. */
    function rangeSelect(visibleIds, anchorId, targetId) {
        const a = visibleIds.indexOf(anchorId);
        const b = visibleIds.indexOf(targetId);
        if (b < 0) return [];
        if (a < 0) return [targetId];
        return visibleIds.slice(Math.min(a, b), Math.max(a, b) + 1);
    }

    function nextCopyTitle(baseTitle, usedTitles) {
        const base = String(baseTitle || 'Untitled').replace(/ \(copy(?: \d+)?\)$/i, '').trim() || 'Untitled';
        const cand1 = `${base} (copy)`;
        if (!usedTitles.has(cand1)) { usedTitles.add(cand1); return cand1; }
        let n = 2;
        while (usedTitles.has(`${base} (copy ${n})`)) n++;
        const cand = `${base} (copy ${n})`;
        usedTitles.add(cand);
        return cand;
    }

    /** Clone `ids` with unique "(copy)" titles right inside their existing folders. */
    function duplicateNotes(list, ids, makeId, now) {
        const wanted = new Set(ids);
        const used = new Set(list.map(t => t.title || ''));
        const newIds = [];
        const out = [];
        list.forEach(t => {
            out.push(t);
            if (!wanted.has(t.id)) return;
            const nid = makeId();
            newIds.push(nid);
            out.push({
                ...t,
                id: nid,
                title: nextCopyTitle(t.title, used),
                pinned: false,
                open: true,
                created: now,
                scrollPos: 0,
                customName: true,
                order: Number.isFinite(t.order) ? t.order + 0.5 : undefined,
            });
        });
        return { tabs: out, newIds };
    }

    /** Paste clipboard ({ mode: 'copy'|'cut', ids }) into `targetFolder` (null = root). */
    function pasteNotes(list, clipboard, targetFolder, folderIds, makeId, now) {
        if (!clipboard || !Array.isArray(clipboard.ids) || !clipboard.ids.length) {
            return { tabs: list, pastedIds: [], clearCut: false };
        }
        const liveIds = clipboard.ids.filter(id => list.some(t => t.id === id));
        if (!liveIds.length) return { tabs: list, pastedIds: [], clearCut: clipboard.mode === 'cut' };
        if (clipboard.mode === 'cut') {
            return {
                tabs: placeNotes(list, liveIds, targetFolder || null, null, false, folderIds),
                pastedIds: liveIds,
                clearCut: true,
            };
        }
        const used = new Set(list.map(t => t.title || ''));
        const fid = targetFolder ? targetFolder.id : null;
        const fname = targetFolder ? targetFolder.name : null;
        const clones = [];
        const pastedIds = [];
        liveIds.forEach(id => {
            const src = list.find(t => t.id === id);
            if (!src) return;
            const nid = makeId();
            pastedIds.push(nid);
            clones.push({
                ...src,
                id: nid,
                title: nextCopyTitle(src.title, used),
                pinned: false,
                open: true,
                created: now,
                scrollPos: 0,
                customName: true,
                folderId: fid,
                folderName: fname,
                order: undefined,
            });
        });
        return { tabs: [...list, ...clones], pastedIds, clearCut: false };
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

    // ── Content-anchored line PINs ──

    const occAt = (trimmed, idx) => {
        const txt = trimmed[idx];
        let c = 0;
        for (let i = 0; i < idx; i++) if (trimmed[i] === txt) c++;
        return c;
    };

    const seedPins = (tab, trimmed) => {
        if (Array.isArray(tab.pinnedRecords)) return tab.pinnedRecords;
        return (tab.pinnedLines || [])
            .filter(n => Number.isFinite(n) && n >= 1 && n <= trimmed.length)
            .map(n => ({ text: trimmed[n - 1], occ: occAt(trimmed, n - 1), line: n }));
    };

    /** Reconciles content-anchored PINs against `lines` and keeps `pinnedLines` synced. */
    function reconcilePins(tab, lines) {
        if (!tab) return tab;
        const trimmed = (lines || []).map(l => String(l == null ? '' : l).trim());
        const records = seedPins(tab, trimmed);
        if (!records.length && (!tab.pinnedLines || !tab.pinnedLines.length)) return tab;

        const used = new Set();
        const resolved = new Array(records.length).fill(null);

        // Pass 1: exact text match (handles insertions/deletions above/below + duplicates)
        records.forEach((pin, idx) => {
            if (!pin.text) return;
            const hits = [];
            for (let i = 0; i < trimmed.length; i++) {
                if (!used.has(i) && trimmed[i] === pin.text) hits.push(i);
            }
            if (!hits.length) return;
            let pick = hits[0];
            if (hits.length > 1) {
                const byOcc = hits.find(i => occAt(trimmed, i) === pin.occ);
                if (byOcc !== undefined) pick = byOcc;
                else pick = hits.reduce((best, i) => (Math.abs(i + 1 - pin.line) < Math.abs(best + 1 - pin.line) ? i : best), hits[0]);
            }
            used.add(pick);
            resolved[idx] = { text: pin.text, occ: occAt(trimmed, pick), line: pick + 1 };
        });

        // Pass 2: split lines (Enter in middle), inline edits, or empty-line pins
        records.forEach((pin, idx) => {
            if (resolved[idx]) return;
            if (!pin.text) {
                const i = pin.line - 1;
                if (i >= 0 && i < trimmed.length && !used.has(i)) {
                    used.add(i);
                    resolved[idx] = { text: trimmed[i], occ: occAt(trimmed, i), line: i + 1 };
                }
                return;
            }
            const compactPin = pin.text.replace(/\s+/g, '');
            // Split check: line[i] + line[i+1] reconstructs the original pinned line
            for (let i = 0; i < trimmed.length - 1; i++) {
                if (used.has(i) || !trimmed[i] || !trimmed[i + 1]) continue;
                const combined = (trimmed[i] + trimmed[i + 1]).replace(/\s+/g, '');
                if (combined === compactPin) {
                    used.add(i);
                    resolved[idx] = { text: trimmed[i], occ: occAt(trimmed, i), line: i + 1 };
                    return;
                }
            }
            // Same-line edit check (appended to line, or trimmed end while keeping prefix)
            const cur = pin.line - 1;
            if (cur >= 0 && cur < trimmed.length && !used.has(cur) && trimmed[cur]) {
                const t = trimmed[cur];
                if (t.startsWith(pin.text) || (pin.text.startsWith(t) && t.length >= 6)) {
                    used.add(cur);
                    resolved[idx] = { text: t, occ: occAt(trimmed, cur), line: cur + 1 };
                }
            }
        });

        const nextRecords = resolved.filter(Boolean);
        const nextLines = [...new Set(nextRecords.map(p => p.line))].sort((a, b) => a - b);
        return { ...tab, pinnedRecords: nextRecords, pinnedLines: nextLines };
    }

    function togglePinLine(tab, lines, lineNum) {
        const trimmed = (lines || []).map(l => String(l == null ? '' : l).trim());
        const synced = reconcilePins(tab, trimmed);
        const recs = synced.pinnedRecords ? synced.pinnedRecords.slice() : [];
        const existing = recs.findIndex(p => p.line === lineNum);
        if (existing >= 0) {
            recs.splice(existing, 1);
        } else if (lineNum >= 1 && lineNum <= trimmed.length) {
            const idx = lineNum - 1;
            recs.push({ text: trimmed[idx], occ: occAt(trimmed, idx), line: lineNum });
        }
        const nextLines = [...new Set(recs.map(p => p.line))].sort((a, b) => a - b);
        return { ...synced, pinnedRecords: recs, pinnedLines: nextLines };
    }

    /**
     * Deduplicates line IDs after contenteditable edits (e.g. Enter cloning a <div>'s data-lid):
     * - If an ID appears multiple times and some copies have text while others are empty,
     *   the first non-empty copy keeps the ID; otherwise the first copy keeps it.
     * - Drops IDs from `pinnedIds` that no longer exist in `items`.
     */
    function syncLineIds(items, pinnedIds, makeId) {
        const pinSet = new Set(pinnedIds || []);
        const counts = new Map();
        const firstNonEmpty = new Map();
        items.forEach((it, i) => {
            if (!it.id) return;
            counts.set(it.id, (counts.get(it.id) || 0) + 1);
            if (!firstNonEmpty.has(it.id) && String(it.text || '').trim() !== '') firstNonEmpty.set(it.id, i);
        });
        const used = new Set();
        const lines = items.map((it, i) => {
            let id = it.id;
            const ownerIdx = firstNonEmpty.has(id) ? firstNonEmpty.get(id) : null;
            const keep = id && !used.has(id) && (ownerIdx === null || ownerIdx === i);
            if (!keep) id = makeId();
            used.add(id);
            return { id, text: it.text };
        });
        const nextPinned = new Set([...pinSet].filter(id => used.has(id)));
        const pinnedLines = [];
        lines.forEach((l, i) => { if (nextPinned.has(l.id)) pinnedLines.push(i + 1); });
        return { lines, pinnedIds: nextPinned, pinnedLines };
    }

    return {
        isOpen, scopeNotes, barOrder, reorder, togglePin, closeSets, plainText, isEmpty, isDisposable,
        nextActive, applyClose, groupByFolder, placeNotes, moveFolder, setFolder, migrateArchived, missingFolders, normalize,
        visibleNoteIds, rangeSelect, duplicateNotes, pasteNotes, reconcilePins, togglePinLine, syncLineIds,
    };
});
