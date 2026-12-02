/* ═══════════════════════════════════════════
 * NOTES CHROME — Chrome-style tab bar + simple journal/folders panel (Notes tab only).
 * Pure logic: notes-chrome-core.js. Data: STATE.notesTabs (persisted by app.js save()).
 * Folder definitions: localStorage 'ct_notes_folders_v2' (+ folderName mirrored on each tab).
 * Hooked into renderNotes() in app.js: prepare(), panelClass(), panelHtml(), barHtml(), wire(), afterRender().
 * ═══════════════════════════════════════════ */
(function () {
    'use strict';

    const C = window.NotesChromeCore;
    if (!C) { console.error('[Notes] notes-chrome-core.js must be loaded before notes-chrome.js'); return; }

    const $ = id => document.getElementById(id);
    const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const notify = (m, t) => (typeof toast === 'function' ? toast(m, t) : console.log('[Notes]', m));
    const K = { folders: 'ct_notes_folders_v2', panel: 'ct_notes_panel_v2', migrated: 'ct_notes_chrome_migrated' };
    const ARCHIVE_ID = 'fld-archive';
    const readJson = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
    const writeJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('[Notes] storage', e); } };

    const ui = {
        folders: readJson(K.folders, []),
        panelOpen: readJson(K.panel, true),
        selected: new Set(),
        dragIds: null, dragBar: false,
        tabScroll: 0, listScroll: 0,
        reveal: false, lastActive: null,
        renameFolder: null,
    };
    const saveFolders = () => writeJson(K.folders, ui.folders);
    const tabs = () => STATE.notesTabs || [];
    const find = id => tabs().find(t => t.id === id);
    const nameOf = t => t.title || 'Untitled';
    const rand = () => Math.random().toString(36).slice(2, 6);
    const folderOf = id => ui.folders.find(f => f.id === id) || null;

    // ── State mutation ──

    function blankTab(list, folderId) {
        const f = folderId ? folderOf(folderId) : null;
        return {
            id: 'tab-' + Date.now() + rand(), title: 'Tab ' + (list.length + 1), content: '',
            pinned: false, tag: null, created: Date.now(), scrollPos: 0, open: true,
            folderId: f ? f.id : null, folderName: f ? f.name : null,
        };
    }

    /** Saves the editor first (so no keystroke is lost), applies update(tabs), normalizes, persists, re-renders. */
    function commit(update) {
        if (typeof _saveActiveTab === 'function') _saveActiveTab();
        const res = update(tabs());
        const list = Array.isArray(res) ? res : res.tabs;
        if (!Array.isArray(res) && res.active) STATE.notesActiveTab = res.active;
        const n = C.normalize(list, STATE.notesActiveTab, l => blankTab(l));
        STATE.notesTabs = n.tabs;
        STATE.notesActiveTab = n.active;
        save();
        renderNotes();
    }

    function rerender() {
        if (typeof _saveActiveTab === 'function') _saveActiveTab();
        renderNotes();
    }

    const patch = (all, ids, upd) => { const s = new Set(ids); return all.map(t => (s.has(t.id) ? { ...t, ...upd } : t)); };

    function activate(id) {
        const t = find(id);
        if (!t) return;
        if (id === STATE.notesActiveTab && C.isOpen(t)) { reveal(); return; }
        ui.reveal = true;
        commit(all => ({ tabs: patch(all, [id], { open: true }), active: id }));
    }

    function newTab(folderId) {
        ui.reveal = true;
        commit(all => { const t = blankTab(all, folderId); return { tabs: [...all, t], active: t.id }; });
        setTimeout(() => { const ed = $('notes-editor'); if (ed) ed.focus(); }, 0);
    }

    function closeTabs(idList, forceActive) {
        if (!idList.length) return;
        ui.reveal = true;
        commit(all => {
            let active = forceActive || STATE.notesActiveTab;
            const closing = new Set(idList);
            if (!forceActive && closing.has(active)) {
                active = C.nextActive(all, idList, active);
                if (!active) {
                    // closing the only open tab: nothing to show unless there is content to keep → start a fresh tab
                    if (idList.every(i => C.isDisposable(all.find(t => t.id === i)))) return all;
                    const nb = blankTab(all);
                    return { tabs: [...C.applyClose(all, idList), nb], active: nb.id };
                }
            }
            return { tabs: C.applyClose(all, idList), active };
        });
    }

    function pinToggle(id) { commit(all => C.togglePin(all, id)); }

    function reorderTabs(id, targetId, after) { commit(all => C.reorder(all, id, targetId, after)); }

    function moveTo(ids, folderId) {
        const f = folderId ? folderOf(folderId) : null;
        if (f && f.collapsed) { ui.folders = ui.folders.map(x => (x.id === f.id ? { ...x, collapsed: false } : x)); saveFolders(); }
        ui.selected.clear();
        commit(all => C.setFolder(all, ids, f));
        notify(f ? `Moved to "${f.name}"` : 'Moved to root', 'success');
    }

    function confirmThen(msg, fn) {
        if (typeof _bvShowConfirm === 'function') _bvShowConfirm(msg, fn);
        else if (window.confirm(msg)) fn();
    }

    function deleteNotes(ids) {
        const n = ids.length;
        confirmThen(n > 1 ? `Delete ${n} notes permanently?` : 'Delete this note permanently?', () => {
            const set = new Set(ids);
            ui.selected.clear();
            commit(all => all.filter(t => !set.has(t.id)));
            notify(n > 1 ? `${n} notes deleted` : 'Note deleted', 'success');
        });
    }

    // ── Folders ──

    function addFolder() {
        const f = { id: 'fld-' + Date.now().toString(36) + rand(), name: 'New folder', collapsed: false };
        ui.folders = [...ui.folders, f];
        saveFolders();
        ui.renameFolder = f.id;
        showPanel(true);
        refreshPanel();
        return f;
    }

    function addFolderAndMove(ids) {
        const f = { id: 'fld-' + Date.now().toString(36) + rand(), name: 'New folder', collapsed: false };
        ui.folders = [...ui.folders, f];
        saveFolders();
        ui.renameFolder = f.id;
        showPanel(true);
        ui.selected.clear();
        commit(all => C.setFolder(all, ids, f));
    }

    function toggleFolder(id) {
        ui.folders = ui.folders.map(f => (f.id === id ? { ...f, collapsed: !f.collapsed } : f));
        saveFolders();
        refreshPanel();
    }

    function renameFolder(id, name) {
        const v = String(name || '').trim();
        ui.renameFolder = null;
        if (!v) { refreshPanel(); return; }
        ui.folders = ui.folders.map(f => (f.id === id ? { ...f, name: v } : f));
        saveFolders();
        commit(all => all.map(t => (t.folderId === id ? { ...t, folderName: v } : t)));
    }

    function deleteFolder(id) {
        const f = folderOf(id);
        if (!f) return;
        ui.folders = ui.folders.filter(x => x.id !== id);
        saveFolders();
        commit(all => all.map(t => (t.folderId === id ? { ...t, folderId: null, folderName: null } : t)));
        notify(`Folder "${f.name}" removed — its notes moved to root`, 'info');
    }

    function showPanel(open) {
        ui.panelOpen = open;
        writeJson(K.panel, open);
        const l = $('ntc-layout');
        if (l) l.classList.toggle('panel-collapsed', !open);
    }

    // ── Upgrade / consistency (runs on every render, cheap) ──

    function prepare() {
        let list = tabs();
        let changed = false;
        if (!localStorage.getItem(K.migrated)) {
            if (list.some(t => t && t.status === 'archived' && !t.folderId)) {
                if (!folderOf(ARCHIVE_ID)) { ui.folders = [...ui.folders, { id: ARCHIVE_ID, name: 'Archive', collapsed: true }]; saveFolders(); }
                const r = C.migrateArchived(list, folderOf(ARCHIVE_ID));
                list = r.tabs;
                changed = changed || r.changed > 0;
            }
            localStorage.setItem(K.migrated, '1');
        }
        const missing = C.missingFolders(list, ui.folders);
        if (missing.length) { ui.folders = [...ui.folders, ...missing]; saveFolders(); }
        const n = C.normalize(list, STATE.notesActiveTab, l => blankTab(l));
        if (n.tabs !== list) { list = n.tabs; changed = true; }
        if (n.active !== STATE.notesActiveTab) { STATE.notesActiveTab = n.active; changed = true; }
        if (changed) { STATE.notesTabs = list; save(); }
    }

    // ── HTML ──

    const initials = s => Array.from(String(s).trim()).slice(0, 2).join('');

    function tabHtml(t, active) {
        const name = nameOf(t);
        const cls = `ntc-tab${active ? ' active' : ''}${t.pinned ? ' pinned' : ''}`;
        const head = `<div class="${cls}" draggable="true" data-id="${esc(t.id)}" title="${esc(name)}">`;
        if (t.pinned) return `${head}<span class="ntc-tab-pin">📌</span><span class="ntc-tab-ini">${esc(initials(name))}</span></div>`;
        return `${head}<span class="ntc-tab-title">${esc(name)}</span><button class="ntc-tab-x" title="Close tab">×</button></div>`;
    }

    function barHtml() {
        const act = STATE.notesActiveTab;
        const strip = C.barOrder(tabs()).map(t => tabHtml(t, t.id === act)).join('');
        return `<div class="ntc-bar">
            <button class="ntc-icon-btn" id="ntc-panel-toggle" title="Show / hide journal">☰</button>
            <div class="ntc-tabs" id="ntc-tabs">${strip}</div>
            <button class="ntc-new" id="ntc-new" title="New tab">+</button>
            <div class="ntc-bar-tools">
                <button class="nt-tool-btn" id="notes-clear-btn" title="Clear current tab">CLEAR</button>
                <button class="nt-tool-btn" id="notes-save-btn" title="Save now">SAVE</button>
            </div>
        </div>`;
    }

    function itemHtml(t) {
        const name = nameOf(t);
        const cls = `ntc-item${t.id === STATE.notesActiveTab ? ' active' : ''}${C.isOpen(t) ? '' : ' closed'}${ui.selected.has(t.id) ? ' sel' : ''}`;
        const mark = t.pinned ? '<span class="ntc-item-pin">📌</span>' : '<span class="ntc-dot"></span>';
        return `<div class="${cls}" draggable="true" data-id="${esc(t.id)}" title="${esc(name)}">${mark}<span class="ntc-item-name">${esc(name)}</span><button class="ntc-more" data-more="${esc(t.id)}" title="Menu">⋯</button></div>`;
    }

    function folderHtml(f, list) {
        const head = ui.renameFolder === f.id
            ? `<input class="ntc-finput" data-finput="${esc(f.id)}" value="${esc(f.name)}" maxlength="60" spellcheck="false">`
            : `<span class="ntc-fname" title="${esc(f.name)}">${esc(f.name)}</span><span class="ntc-fcount">${list.length}</span><button class="ntc-more" data-fmore="${esc(f.id)}" title="Folder menu">⋯</button>`;
        const body = f.collapsed ? '' : (list.map(itemHtml).join('') || '<div class="ntc-empty">Drop notes here</div>');
        return `<div class="ntc-folder" data-folder="${esc(f.id)}">
            <div class="ntc-fhead" data-fhead="${esc(f.id)}"><span class="ntc-caret">${f.collapsed ? '▸' : '▾'}</span><span class="ntc-ficon">📁</span>${head}</div>${body}</div>`;
    }

    function panelHtml() {
        const g = C.groupByFolder(tabs(), ui.folders.map(f => f.id));
        const folders = ui.folders.map(f => folderHtml(f, g.groups.get(f.id) || [])).join('');
        const label = ui.folders.length ? `<div class="ntc-rootlabel">Unfiled · ${g.root.length}</div>` : '';
        return `<aside class="ntc-panel" id="ntc-panel">
            <div class="ntc-panel-head">
                <span class="ntc-panel-title">Journal · ${tabs().length}</span>
                <button class="ntc-btn" id="ntc-add-folder" title="New folder">+ Folder</button>
                <button class="ntc-btn" id="ntc-add-note" title="New note">+ Note</button>
            </div>
            <div class="ntc-list" id="ntc-list">${folders}${label}<div class="ntc-root">${g.root.map(itemHtml).join('')}</div></div>
        </aside>`;
    }

    const panelClass = () => (ui.panelOpen ? '' : 'panel-collapsed');

    function refreshPanel() {
        const p = $('ntc-panel');
        if (!p) return;
        const list = $('ntc-list');
        const top = list ? list.scrollTop : 0;
        p.outerHTML = panelHtml();
        wirePanel();
        const l2 = $('ntc-list');
        if (l2) l2.scrollTop = top;
    }

    // ── Context menu ──

    let dismissMenu = null;
    function closeMenu() {
        const m = $('ntc-menu');
        if (m) m.remove();
        if (dismissMenu) { dismissMenu(); dismissMenu = null; }
    }

    /** items: { label, run, disabled, danger, sub:[items] } | { sep:true } */
    function showMenu(x, y, items) {
        closeMenu();
        const m = document.createElement('div');
        m.id = 'ntc-menu';
        m.className = 'ntc-menu';
        const place = () => {
            m.style.left = Math.max(4, Math.min(x, window.innerWidth - m.offsetWidth - 6)) + 'px';
            m.style.top = Math.max(4, Math.min(y, window.innerHeight - m.offsetHeight - 6)) + 'px';
        };
        const add = (parent, it) => {
            if (!it) return;
            if (it.sep) { const s = document.createElement('div'); s.className = 'ntc-menu-sep'; parent.appendChild(s); return; }
            const row = document.createElement('div');
            row.className = 'ntc-menu-item' + (it.disabled ? ' disabled' : '') + (it.danger ? ' danger' : '');
            row.textContent = it.label + (it.sub ? '   ▸' : '');
            parent.appendChild(row);
            if (it.sub) {
                const box = document.createElement('div');
                box.className = 'ntc-menu-sub';
                box.hidden = true;
                it.sub.forEach(s => add(box, s));
                parent.appendChild(box);
                row.addEventListener('click', ev => { ev.stopPropagation(); box.hidden = !box.hidden; place(); });
            } else if (!it.disabled) {
                row.addEventListener('click', ev => { ev.stopPropagation(); closeMenu(); it.run(); });
            }
        };
        items.forEach(it => add(m, it));
        document.body.appendChild(m);
        place();
        const onDown = ev => { if (!m.contains(ev.target)) closeMenu(); };
        const onKey = ev => { if (ev.key === 'Escape') closeMenu(); };
        setTimeout(() => {
            document.addEventListener('mousedown', onDown, true);
            document.addEventListener('keydown', onKey, true);
            window.addEventListener('blur', closeMenu);
            window.addEventListener('resize', closeMenu);
        }, 0);
        dismissMenu = () => {
            document.removeEventListener('mousedown', onDown, true);
            document.removeEventListener('keydown', onKey, true);
            window.removeEventListener('blur', closeMenu);
            window.removeEventListener('resize', closeMenu);
        };
    }

    function folderSub(ids) {
        const members = ids.map(find).filter(Boolean);
        const inFolder = id => members.length > 0 && members.every(t => t.folderId === id);
        const items = ui.folders.map(f => ({ label: (inFolder(f.id) ? '✓ ' : '') + '📁 ' + f.name, disabled: inFolder(f.id), run: () => moveTo(ids, f.id) }));
        items.push({ label: '↩ No folder (root)', disabled: members.every(t => !t.folderId), run: () => moveTo(ids, null) });
        items.push({ sep: true });
        items.push({ label: '＋ New folder…', run: () => addFolderAndMove(ids) });
        return items;
    }

    function tabMenu(e, id) {
        const t = find(id);
        if (!t) return;
        const s = C.closeSets(tabs(), id);
        showMenu(e.clientX, e.clientY, [
            { label: t.pinned ? 'Unpin Tab' : 'Pin Tab', run: () => pinToggle(id) },
            { sep: true },
            { label: 'Close Tab', run: () => closeTabs([id]) },
            { label: 'Close Other Tabs', disabled: !s.others.length, run: () => closeTabs(s.others, id) },
            { label: 'Close Tabs to the Left', disabled: !s.left.length, run: () => closeTabs(s.left, id) },
            { label: 'Close Tabs to the Right', disabled: !s.right.length, run: () => closeTabs(s.right, id) },
            { sep: true },
            { label: 'Move to Folder', sub: folderSub([id]) },
        ]);
    }

    function itemMenu(x, y, id) {
        const t = find(id);
        if (!t) return;
        const ids = ui.selected.has(id) && ui.selected.size > 1 ? [...ui.selected] : [id];
        const multi = ids.length > 1;
        const items = [];
        if (!multi) {
            items.push({ label: C.isOpen(t) ? 'Focus Tab' : 'Open Tab', run: () => activate(id) });
            items.push({ label: t.pinned ? 'Unpin Tab' : 'Pin Tab', run: () => pinToggle(id) });
            items.push({ label: 'Rename…', run: () => window._ntStartRename && window._ntStartRename(id) });
        }
        items.push({ label: multi ? `Move ${ids.length} notes to Folder` : 'Move to Folder', sub: folderSub(ids) });
        items.push({ sep: true });
        if (!multi && C.isOpen(t)) items.push({ label: 'Close Tab', run: () => closeTabs([id]) });
        items.push({ label: multi ? `Delete ${ids.length} notes…` : 'Delete note…', danger: true, run: () => deleteNotes(ids) });
        showMenu(x, y, items);
    }

    function folderMenu(x, y, id) {
        const f = folderOf(id);
        if (!f) return;
        showMenu(x, y, [
            { label: 'New note in folder', run: () => newTab(id) },
            { label: 'Rename folder', run: () => { ui.renameFolder = id; refreshPanel(); } },
            { sep: true },
            { label: 'Delete folder (notes move to root)', danger: true, run: () => deleteFolder(id) },
        ]);
    }

    // ── Wiring ──

    function clearMarks() {
        document.querySelectorAll('.drop-before,.drop-after,.drop,.drop-root').forEach(el => el.classList.remove('drop-before', 'drop-after', 'drop', 'drop-root'));
    }
    function endDrag() { ui.dragIds = null; ui.dragBar = false; clearMarks(); document.querySelectorAll('.dragging').forEach(el => el.classList.remove('dragging')); }

    function wireBar() {
        const strip = $('ntc-tabs');
        if (!strip) return;
        const idOf = e => { const el = e.target.closest('.ntc-tab'); return el ? el.dataset.id : null; };

        strip.addEventListener('click', e => {
            const id = idOf(e);
            if (!id) return;
            if (e.target.closest('.ntc-tab-x')) { e.stopPropagation(); closeTabs([id]); return; }
            activate(id);
        });
        strip.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
        strip.addEventListener('auxclick', e => { const id = idOf(e); if (id && e.button === 1) { e.preventDefault(); closeTabs([id]); } });
        strip.addEventListener('dblclick', e => {
            const id = idOf(e);
            if (id) { if (window._ntStartRename) window._ntStartRename(id); } else newTab();
        });
        strip.addEventListener('contextmenu', e => { const id = idOf(e); if (id) { e.preventDefault(); tabMenu(e, id); } });
        strip.addEventListener('scroll', () => { ui.tabScroll = strip.scrollLeft; });
        strip.addEventListener('wheel', e => {
            if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { strip.scrollLeft += e.deltaY; e.preventDefault(); }
        }, { passive: false });

        strip.addEventListener('dragstart', e => {
            const el = e.target.closest('.ntc-tab');
            if (!el) return;
            ui.dragIds = [el.dataset.id]; ui.dragBar = true;
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', el.dataset.id);
            el.classList.add('dragging');
        });
        strip.addEventListener('dragover', e => {
            if (!ui.dragBar) return;
            const r0 = strip.getBoundingClientRect();
            if (e.clientX < r0.left + 40) strip.scrollLeft -= 14; else if (e.clientX > r0.right - 40) strip.scrollLeft += 14;
            clearMarks();
            const el = e.target.closest('.ntc-tab');
            if (!el || el.dataset.id === ui.dragIds[0]) { e.preventDefault(); return; }
            const src = find(ui.dragIds[0]), dst = find(el.dataset.id);
            if (!src || !dst || !!src.pinned !== !!dst.pinned) return; // cannot cross the pinned boundary
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            const r = el.getBoundingClientRect();
            el.classList.add(e.clientX < r.left + r.width / 2 ? 'drop-before' : 'drop-after');
        });
        strip.addEventListener('drop', e => {
            if (!ui.dragBar) return;
            e.preventDefault();
            const el = e.target.closest('.ntc-tab');
            const src = ui.dragIds && ui.dragIds[0];
            let after = false;
            if (el) { const r = el.getBoundingClientRect(); after = e.clientX >= r.left + r.width / 2; }
            const target = el && el.dataset.id;
            endDrag();
            if (src && target && src !== target) reorderTabs(src, target, after);
        });
        strip.addEventListener('dragend', endDrag);

        $('ntc-new')?.addEventListener('click', () => newTab());
        $('ntc-panel-toggle')?.addEventListener('click', () => showPanel(!ui.panelOpen));
    }

    function wirePanel() {
        const p = $('ntc-panel');
        if (!p) return;
        const list = $('ntc-list');
        list.addEventListener('scroll', () => { ui.listScroll = list.scrollTop; });

        $('ntc-add-folder')?.addEventListener('click', addFolder);
        $('ntc-add-note')?.addEventListener('click', () => newTab());

        const input = p.querySelector('.ntc-finput');
        if (input) {
            let done = false;
            const finish = ok => { if (done) return; done = true; renameFolder(input.dataset.finput, ok ? input.value : ''); };
            input.focus(); input.select();
            input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') finish(true); else if (e.key === 'Escape') finish(false); });
            input.addEventListener('blur', () => finish(true));
            input.addEventListener('click', e => e.stopPropagation());
        }

        p.addEventListener('click', e => {
            const more = e.target.closest('[data-more]');
            if (more) { e.stopPropagation(); const r = more.getBoundingClientRect(); itemMenu(r.left, r.bottom + 2, more.dataset.more); return; }
            const fmore = e.target.closest('[data-fmore]');
            if (fmore) { e.stopPropagation(); const r = fmore.getBoundingClientRect(); folderMenu(r.left, r.bottom + 2, fmore.dataset.fmore); return; }
            const fh = e.target.closest('.ntc-fhead');
            if (fh) { if (!e.target.closest('.ntc-finput')) toggleFolder(fh.dataset.fhead); return; }
            const it = e.target.closest('.ntc-item');
            if (!it) return;
            const id = it.dataset.id;
            if (e.ctrlKey || e.metaKey) {
                ui.selected.has(id) ? ui.selected.delete(id) : ui.selected.add(id);
                refreshPanel();
                return;
            }
            ui.selected.clear();
            activate(id);
        });
        p.addEventListener('dblclick', e => {
            const fh = e.target.closest('.ntc-fhead');
            if (fh && e.target.closest('.ntc-fname')) { ui.renameFolder = fh.dataset.fhead; refreshPanel(); }
        });
        p.addEventListener('contextmenu', e => {
            const it = e.target.closest('.ntc-item');
            if (it) { e.preventDefault(); itemMenu(e.clientX, e.clientY, it.dataset.id); return; }
            const fh = e.target.closest('.ntc-fhead');
            if (fh) { e.preventDefault(); folderMenu(e.clientX, e.clientY, fh.dataset.fhead); }
        });

        // drag notes (from the journal or from the tab bar) into folders / back to root
        p.addEventListener('dragstart', e => {
            const it = e.target.closest('.ntc-item');
            if (!it) return;
            const id = it.dataset.id;
            ui.dragIds = ui.selected.has(id) ? [...ui.selected] : [id];
            ui.dragBar = false;
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', id);
            it.classList.add('dragging');
        });
        p.addEventListener('dragover', e => {
            if (!ui.dragIds || !e.target.closest('.ntc-list')) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            clearMarks();
            const folder = e.target.closest('.ntc-folder');
            if (folder) folder.querySelector('.ntc-fhead').classList.add('drop');
            else list.classList.add('drop-root');
        });
        p.addEventListener('drop', e => {
            if (!ui.dragIds || !e.target.closest('.ntc-list')) return;
            e.preventDefault();
            const folder = e.target.closest('.ntc-folder');
            const ids = ui.dragIds;
            endDrag();
            moveTo(ids, folder ? folder.dataset.folder : null);
        });
        p.addEventListener('dragend', endDrag);
    }

    function wire() {
        closeMenu();
        endDrag();
        wireBar();
        wirePanel();
        $('notes-editor')?.addEventListener('blur', () => { if (typeof _saveActiveTab === 'function') _saveActiveTab(); });
        if (!window.__ntcFlushBound) {
            window.__ntcFlushBound = true;
            const flush = () => { if ($('notes-editor') && typeof _saveActiveTab === 'function') _saveActiveTab(); };
            window.addEventListener('beforeunload', flush);
            document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
        }
    }

    function reveal() {
        const strip = $('ntc-tabs'), list = $('ntc-list');
        const inView = (box, el, horiz) => {
            const a = horiz ? el.offsetLeft : el.offsetTop, len = horiz ? el.offsetWidth : el.offsetHeight;
            const s = horiz ? box.scrollLeft : box.scrollTop, view = horiz ? box.clientWidth : box.clientHeight;
            return a >= s && a + len <= s + view;
        };
        const center = (box, el, horiz) => {
            if (!box || !el || inView(box, el, horiz)) return;
            if (horiz) box.scrollLeft = el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2;
            else box.scrollTop = el.offsetTop - (box.clientHeight - el.offsetHeight) / 2;
        };
        if (strip) center(strip, strip.querySelector('.ntc-tab.active'), true);
        if (list) center(list, list.querySelector('.ntc-item.active'), false);
    }

    function afterRender() {
        const strip = $('ntc-tabs'), list = $('ntc-list');
        if (strip) strip.scrollLeft = ui.tabScroll;
        if (list) list.scrollTop = ui.listScroll;
        if (ui.reveal || STATE.notesActiveTab !== ui.lastActive) reveal();
        ui.lastActive = STATE.notesActiveTab;
        ui.reveal = false;
    }

    window.NotesChrome = { prepare, barHtml, panelHtml, panelClass, wire, afterRender };
})();
