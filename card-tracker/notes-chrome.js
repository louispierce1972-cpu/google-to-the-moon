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
    const K = { folders: 'ct_notes_folders_v2', panel: 'ct_notes_panel_v2', scope: 'ct_notes_scope_v1', migrated: 'ct_notes_chrome_migrated' };
    const ARCHIVE_ID = 'fld-archive';
    const ITEM_COLORS = [
        { label: 'Red', color: '#ef4444' },
        { label: 'Orange', color: '#f97316' },
        { label: 'Yellow', color: '#eab308' },
        { label: 'Green', color: '#22c55e' },
        { label: 'Blue', color: '#3b82f6' },
        { label: 'Purple', color: '#a855f7' },
        { label: 'Cyan', color: '#06b6d4' },
        { label: 'Pink', color: '#ec4899' },
        { label: 'White', color: '#f1f5f9' },
    ];
    const readJson = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
    const writeJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('[Notes] storage', e); } };

    const ui = {
        folders: readJson(K.folders, []),
        panelOpen: readJson(K.panel, true),
        scope: readJson(K.scope, 'all'),
        selected: new Set(),
        anchorId: null,
        activeFolderId: null,
        clipboard: null, // { mode: 'copy' | 'cut', ids: string[] }
        dragIds: null, dragBar: false,
        tabScroll: 0, listScroll: 0,
        reveal: false, lastActive: null,
        renameFolder: null, renameNote: null, renameTab: null,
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
        if (typeof _saveActiveTab === 'function') _saveActiveTab();
        const wasClosed = !C.isOpen(t);
        if (wasClosed) STATE.notesTabs = patch(tabs(), [id], { open: true });
        STATE.notesActiveTab = id;
        ui.lastActive = id;
        save();
        if (wasClosed) {
            refreshBar();
            document.querySelectorAll('.ntc-item').forEach(el => {
                if (el.dataset.id === id) el.classList.remove('closed');
            });
        }
        document.querySelectorAll('.ntc-tab').forEach(el => el.classList.toggle('active', el.dataset.id === id));
        document.querySelectorAll('.ntc-item').forEach(el => el.classList.toggle('active', el.dataset.id === id));
        const ed = $('notes-editor');
        if (ed) {
            const content = t.content || '';
            ed.innerHTML = content;
            if (typeof _rebuildLineNums === 'function') _rebuildLineNums(ed);
            window._ntLoadedHtml = ed.innerHTML;
            const lines = document.querySelectorAll('#notes-line-nums .nl-row').length || 1;
            const info = document.querySelector('.notes-saved-info');
            if (info) info.textContent = `${lines} lines`;
            ed.scrollTop = t.scrollPos || 0;
            const nums = $('notes-line-nums');
            if (nums) nums.scrollTop = ed.scrollTop;
        }
        reveal();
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
        if (typeof _bvShowConfirm === 'function' && $('bv-edit-modal')) { _bvShowConfirm(msg, fn); return; }
        document.getElementById('ntc-confirm-overlay')?.remove();
        const ov = document.createElement('div');
        ov.id = 'ntc-confirm-overlay';
        ov.className = 'modal-overlay';
        ov.innerHTML = `<div class="modal modal-xs"><div class="modal-body" style="padding:18px 20px;font-size:13px">${esc(msg)}</div><div class="modal-footer"><button class="btn-cancel" id="ntc-cf-no">Cancel</button><button class="btn-primary btn-danger" id="ntc-cf-yes">Delete</button></div></div>`;
        document.body.appendChild(ov);
        const close = () => ov.remove();
        $('ntc-cf-no').onclick = close;
        ov.addEventListener('click', e => { if (e.target === ov) close(); });
        $('ntc-cf-yes').onclick = () => { close(); fn(); };
    }

    function startNoteRename(id) {
        if (!find(id)) return;
        ui.renameFolder = null;
        ui.renameTab = null;
        ui.renameNote = id;
        showPanel(true);
        refreshPanel();
    }

    function finishNoteRename(id, val) {
        const v = String(val || '').trim();
        ui.renameNote = null;
        if (!v) { refreshPanel(); return; }
        if (typeof _saveActiveTab === 'function') _saveActiveTab();
        STATE.notesTabs = tabs().map(t => (t.id === id ? { ...t, title: v, customName: true } : t));
        save();
        refreshPanel();
        refreshBar();
    }

    function refreshBar() {
        const b = document.querySelector('.ntc-bar');
        if (!b) { rerender(); return; }
        const strip = $('ntc-tabs');
        const left = strip ? strip.scrollLeft : 0;
        b.outerHTML = barHtml();
        wireBar();
        const s2 = $('ntc-tabs');
        if (s2) s2.scrollLeft = left;
    }

    function startTabRename(id) {
        const t = find(id);
        if (!t) return;
        ui.renameFolder = null;
        ui.renameNote = null;
        ui.renameTab = id;
        const tabEl = document.querySelector(`#ntc-tabs .ntc-tab[data-id="${CSS.escape(id)}"]`);
        if (!tabEl) { refreshBar(); return; }
        const name = nameOf(t);
        const tp = titleParts(name);
        const cDot = t.color ? '<span class="ntc-tab-cdot" aria-hidden="true"></span>' : '';
        tabEl.draggable = false;
        tabEl.innerHTML = `${cDot}${tp.flag}<input class="ntc-tab-input" data-tinput="${esc(t.id)}" value="${esc(name)}" maxlength="160" spellcheck="false">`;
        wireTabInput(tabEl.querySelector('.ntc-tab-input'));
    }

    function finishTabRename(id, val) {
        const v = String(val || '').trim();
        ui.renameTab = null;
        const t = find(id);
        if (v && t && v !== nameOf(t)) {
            if (typeof _saveActiveTab === 'function') _saveActiveTab();
            STATE.notesTabs = tabs().map(x => (x.id === id ? { ...x, title: v, customName: true } : x));
            save();
            refreshPanel();
        }
        const updated = find(id);
        const tabEl = document.querySelector(`#ntc-tabs .ntc-tab[data-id="${CSS.escape(id)}"]`);
        if (tabEl && updated) {
            tabEl.outerHTML = tabHtml(updated, updated.id === STATE.notesActiveTab);
        } else {
            refreshBar();
        }
    }

    function wireTabInput(tInput) {
        if (!tInput) return;
        let done = false;
        const finish = ok => {
            if (done) return;
            done = true;
            finishTabRename(tInput.dataset.tinput, ok ? tInput.value : '');
        };
        tInput.focus();
        tInput.select();
        tInput.addEventListener('keydown', e => {
            e.stopPropagation();
            if (e.key === 'Enter') { e.preventDefault(); finish(true); }
            else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
        });
        tInput.addEventListener('blur', () => finish(true));
        tInput.addEventListener('click', e => e.stopPropagation());
        tInput.addEventListener('mousedown', e => e.stopPropagation());
        tInput.addEventListener('dblclick', e => e.stopPropagation());
    }

    function deleteNotes(ids) {
        if (!ids.length) return;
        const n = ids.length;
        confirmThen(n > 1 ? `Delete ${n} notes permanently?` : 'Delete this note permanently?', () => {
            const set = new Set(ids);
            ui.selected.clear();
            ui.anchorId = null;
            if (ui.clipboard) {
                ui.clipboard.ids = ui.clipboard.ids.filter(id => !set.has(id));
                if (!ui.clipboard.ids.length) ui.clipboard = null;
            }
            commit(all => all.filter(t => !set.has(t.id)));
            notify(n > 1 ? `${n} notes deleted` : 'Note deleted', 'success');
            setTimeout(() => $('ntc-list')?.focus({ preventScroll: true }), 0);
        });
    }

    // ── Selection, Clipboard, Duplicate ──

    const newNoteId = () => 'tab-' + Date.now() + rand();

    function getTargetIds(fallbackId) {
        if (ui.selected.size > 0) {
            const vis = C.visibleNoteIds(tabs(), ui.folders, ui.scope);
            const ordered = vis.filter(id => ui.selected.has(id));
            return ordered.length ? ordered : [...ui.selected].filter(find);
        }
        const id = fallbackId || STATE.notesActiveTab;
        return id && find(id) ? [id] : [];
    }

    function hasClipboard() {
        return !!(ui.clipboard && ui.clipboard.ids.some(find));
    }

    function copyNotes(ids) {
        const valid = ids.filter(find);
        if (!valid.length) return;
        ui.clipboard = { mode: 'copy', ids: valid };
        const txt = valid.map(id => {
            const t = find(id);
            return `${nameOf(t)}\n${C.plainText(t.content).trim()}`.trim();
        }).join('\n\n---\n\n');
        try { navigator.clipboard?.writeText(txt).catch(() => {}); } catch {}
        refreshPanel();
        notify(valid.length > 1 ? `Copied ${valid.length} notes` : 'Note copied', 'info');
    }

    function cutNotes(ids) {
        const valid = ids.filter(find);
        if (!valid.length) return;
        ui.clipboard = { mode: 'cut', ids: valid };
        refreshPanel();
        notify(valid.length > 1 ? `Cut ${valid.length} notes` : 'Note cut', 'info');
    }

    function pasteFromClipboard(explicitFolderId) {
        if (!hasClipboard()) return;
        const fid = explicitFolderId !== undefined
            ? explicitFolderId
            : (ui.scope !== 'all' ? ui.scope : (ui.activeFolderId !== null ? ui.activeFolderId : (find(STATE.notesActiveTab)?.folderId || null)));
        const folder = fid ? folderOf(fid) : null;
        if (folder && folder.collapsed) {
            ui.folders = ui.folders.map(x => (x.id === folder.id ? { ...x, collapsed: false } : x));
            saveFolders();
        }
        const mode = ui.clipboard.mode;
        let pasted = [];
        let clearCut = false;
        commit(all => {
            const r = C.pasteNotes(all, ui.clipboard, folder, ui.folders.map(f => f.id), newNoteId, Date.now());
            pasted = r.pastedIds;
            clearCut = r.clearCut;
            return pasted.length === 1 ? { tabs: r.tabs, active: pasted[0] } : r.tabs;
        });
        if (clearCut) ui.clipboard = null;
        ui.selected = new Set(pasted);
        ui.anchorId = pasted[0] || null;
        refreshPanel();
        notify(mode === 'cut'
            ? (pasted.length > 1 ? `Moved ${pasted.length} notes` : 'Note moved')
            : (pasted.length > 1 ? `Pasted ${pasted.length} notes` : 'Note pasted'), 'success');
    }

    function dupNotes(ids) {
        const valid = ids.filter(find);
        if (!valid.length) return;
        let created = [];
        commit(all => {
            const r = C.duplicateNotes(all, valid, newNoteId, Date.now());
            created = r.newIds;
            return created.length === 1 ? { tabs: r.tabs, active: created[0] } : r.tabs;
        });
        ui.selected = new Set(created);
        ui.anchorId = created[0] || null;
        refreshPanel();
        notify(created.length > 1 ? `Duplicated ${created.length} notes` : 'Note duplicated', 'success');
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
        let collapsed = false;
        ui.folders = ui.folders.map(f => {
            if (f.id !== id) return f;
            collapsed = !f.collapsed;
            return { ...f, collapsed };
        });
        saveFolders();
        const fEl = document.querySelector(`.ntc-folder[data-folder="${CSS.escape(id)}"]`);
        if (!fEl) { refreshPanel(); return; }
        fEl.classList.toggle('collapsed', collapsed);
        const caret = fEl.querySelector('.ntc-caret');
        if (caret) caret.textContent = collapsed ? '▸' : '▾';
        const body = fEl.querySelector('.ntc-fbody');
        if (body) {
            if (collapsed) { body.innerHTML = ''; }
            else {
                const g = C.groupByFolder(tabs(), ui.folders.map(x => x.id));
                const list = g.groups.get(id) || [];
                body.innerHTML = list.map(itemHtml).join('') || '<div class="ntc-empty">Drop notes here</div>';
            }
        }
    }

    function renameFolder(id, name) {
        const v = String(name || '').trim();
        ui.renameFolder = null;
        if (!v) { refreshPanel(); return; }
        ui.folders = ui.folders.map(f => (f.id === id ? { ...f, name: v } : f));
        saveFolders();
        if (typeof _saveActiveTab === 'function') _saveActiveTab();
        STATE.notesTabs = tabs().map(t => (t.folderId === id ? { ...t, folderName: v } : t));
        save();
        refreshPanel();
    }

    function deleteFolder(id) {
        const f = folderOf(id);
        if (!f) return;
        if (ui.scope === id) { ui.scope = 'all'; writeJson(K.scope, 'all'); }
        ui.folders = ui.folders.filter(x => x.id !== id);
        saveFolders();
        commit(all => all.map(t => (t.folderId === id ? { ...t, folderId: null, folderName: null } : t)));
        notify(`Folder "${f.name}" removed — its notes moved to root`, 'info');
    }

    function setFolderColor(id, color) {
        ui.folders = ui.folders.map(f => (f.id === id ? { ...f, color: color || null } : f));
        saveFolders();
        renderNotes();
    }

    function setNotesColor(ids, color) {
        const set = new Set(ids);
        commit(all => all.map(t => (set.has(t.id) ? { ...t, color: color || null } : t)));
    }

    function setScope(nextScope) {
        const s = nextScope && nextScope !== 'all' && folderOf(nextScope) ? nextScope : 'all';
        if (typeof _saveActiveTab === 'function') _saveActiveTab();
        ui.scope = s;
        writeJson(K.scope, s);
        ui.selected.clear();
        ui.anchorId = null;
        ui.activeFolderId = s === 'all' ? null : s;
        ui.listScroll = 0;
        ui.reveal = true;
        if (s !== 'all') {
            const scoped = C.groupByFolder(tabs(), ui.folders.map(f => f.id)).groups.get(s) || [];
            if (scoped.length && !scoped.some(t => t.id === STATE.notesActiveTab)) {
                commit(all => ({ tabs: patch(all, [scoped[0].id], { open: true }), active: scoped[0].id }));
                return;
            }
        }
        renderNotes();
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
        if (ui.scope !== 'all' && !folderOf(ui.scope)) { ui.scope = 'all'; writeJson(K.scope, 'all'); }
        const n = C.normalize(list, STATE.notesActiveTab, l => blankTab(l));
        if (n.tabs !== list) { list = n.tabs; changed = true; }
        if (n.active !== STATE.notesActiveTab) { STATE.notesActiveTab = n.active; changed = true; }
        if (changed) { STATE.notesTabs = list; save(); }
    }

    // ── HTML ──

    const initials = s => Array.from(String(s).trim()).slice(0, 2).join('');
    const F = window.NotesFlags || null;
    const FOLDER_SVG = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M1.75 4.25a1 1 0 011-1h3.2l1.5 1.5h5.8a1 1 0 011 1v6.5a1 1 0 01-1 1H2.75a1 1 0 01-1-1z"/></svg>';

    /** Title → { label, flag html } (auto-detected country or a leading flag emoji typed by the user). */
    function titleParts(name) {
        if (!F) return { label: name, flag: '', cc: null };
        const a = F.analyze(name);
        const url = a.cc ? F.flagUrl(a.cc) : null;
        const flag = url ? `<img class="ntc-flag" src="${url}" alt="${a.cc}" title="${a.cc}" width="16" height="12" loading="lazy" onerror="this.remove()">` : '';
        return { label: a.label || name, flag, cc: a.cc };
    }

    // card counts are cached per note content string (cheap re-renders)
    const cardMemo = new Map();
    function cardCount(t) {
        if (!F) return 0;
        const content = t.content || '';
        const hit = cardMemo.get(t.id);
        if (hit && hit.content === content) return hit.n;
        const n = F.countCards(C.plainText(content));
        cardMemo.set(t.id, { content, n });
        return n;
    }
    const shortDate = ms => {
        const d = new Date(+ms || 0);
        return +ms ? `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}` : '';
    };

    function tabHtml(t, active) {
        const name = nameOf(t);
        const tp = titleParts(name);
        const cls = `ntc-tab${active ? ' active' : ''}${t.pinned ? ' pinned' : ''}${t.color ? ' has-color' : ''}`;
        const cStyle = t.color ? ` style="--tab-c:${esc(t.color)}"` : '';
        const cDot = t.color ? '<span class="ntc-tab-cdot" aria-hidden="true"></span>' : '';
        if (ui.renameTab === t.id) {
            return `<div class="${cls}"${cStyle} draggable="false" data-id="${esc(t.id)}">${cDot}${tp.flag}<input class="ntc-tab-input" data-tinput="${esc(t.id)}" value="${esc(name)}" maxlength="160" spellcheck="false"></div>`;
        }
        const head = `<div class="${cls}"${cStyle} draggable="true" data-id="${esc(t.id)}" title="${esc(name)}">`;
        if (t.pinned) return `${head}<span class="ntc-tab-pin">📌</span>${cDot}${tp.flag || `<span class="ntc-tab-ini">${esc(initials(tp.label))}</span>`}</div>`;
        return `${head}${cDot}${tp.flag}<span class="ntc-tab-title">${esc(tp.label)}</span><button class="ntc-tab-x" title="Close tab">×</button></div>`;
    }

    function barHtml() {
        const act = STATE.notesActiveTab;
        const strip = C.barOrder(tabs(), ui.scope).map(t => tabHtml(t, t.id === act)).join('');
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
        const tp = titleParts(name);
        const isCut = ui.clipboard?.mode === 'cut' && ui.clipboard.ids.includes(t.id);
        const cls = `ntc-item${t.id === STATE.notesActiveTab ? ' active' : ''}${C.isOpen(t) ? '' : ' closed'}${ui.selected.has(t.id) ? ' sel' : ''}${isCut ? ' cut' : ''}${t.color ? ' has-color' : ''}`;
        const cStyle = t.color ? ` style="--tab-c:${esc(t.color)}"` : '';
        const mark = t.pinned ? '<span class="ntc-item-pin">📌</span>' : '<span class="ntc-dot"></span>';
        if (ui.renameNote === t.id) {
            return `<div class="${cls}"${cStyle} data-id="${esc(t.id)}">${mark}<input class="ntc-finput" data-ninput="${esc(t.id)}" value="${esc(name)}" maxlength="160" spellcheck="false"></div>`;
        }
        const n = cardCount(t);
        const meta = n ? `<span class="ntc-meta"><span class="ntc-meta-n" title="${n} card${n === 1 ? '' : 's'}">${n}</span></span>` : '';
        const tip = `${name}${n ? ` · ${n} card${n === 1 ? '' : 's'}` : ''}`;
        return `<div class="${cls}"${cStyle} data-id="${esc(t.id)}" title="${esc(tip)}">${mark}${tp.flag}<span class="ntc-item-name">${esc(tp.label)}</span>${meta}<button class="ntc-more" data-more="${esc(t.id)}" title="Menu">⋯</button></div>`;
    }

    function folderHtml(f, list) {
        const head = ui.renameFolder === f.id
            ? `<input class="ntc-finput" data-finput="${esc(f.id)}" value="${esc(f.name)}" maxlength="160" spellcheck="false">`
            : (() => {
                const tp = titleParts(f.name);
                return `${tp.flag}<span class="ntc-fname" title="${esc(f.name)}">${esc(tp.label)}</span><span class="ntc-fcount">${list.length}</span>`
                    + `<button class="ntc-more ntc-fadd" data-fadd="${esc(f.id)}" title="New note in folder">+</button>`
                    + `<button class="ntc-more" data-fmore="${esc(f.id)}" title="Folder menu">⋯</button>`;
            })();
        const body = f.collapsed ? '' : (list.map(itemHtml).join('') || '<div class="ntc-empty">Drop notes here</div>');
        const cStyle = f.color ? ` style="--fld-c:${esc(f.color)}"` : '';
        return `<div class="ntc-folder${f.collapsed ? ' collapsed' : ''}${f.color ? ' has-color' : ''}"${cStyle} data-folder="${esc(f.id)}">
            <div class="ntc-fhead" data-fhead="${esc(f.id)}"><span class="ntc-caret">${f.collapsed ? '▸' : '▾'}</span><span class="ntc-ficon">${FOLDER_SVG}</span>${head}</div><div class="ntc-fbody">${body}</div></div>`;
    }

    function panelHtml() {
        const allTabs = tabs();
        const g = C.groupByFolder(allTabs, ui.folders.map(f => f.id));
        const activeFolder = ui.scope !== 'all' ? folderOf(ui.scope) : null;
        let scopeBarHtml;
        let listBodyHtml;
        if (activeFolder) {
            const list = g.groups.get(activeFolder.id) || [];
            const tp = titleParts(activeFolder.name);
            scopeBarHtml = `<div class="ntc-scope-bar">
                <button class="ntc-scope-btn" id="ntc-scope-all" title="Show all notes & folders">← All Notes <span class="ntc-scope-cnt">${allTabs.length}</span></button>
                <span class="ntc-scope-cur">${tp.flag}<span class="ntc-scope-name" title="${esc(activeFolder.name)}">${esc(tp.label)}</span><span class="ntc-scope-cnt">${list.length}</span></span>
            </div>`;
            listBodyHtml = `<div class="ntc-scoped-list">${list.map(itemHtml).join('') || '<div class="ntc-empty">No notes in this folder yet</div>'}</div>`;
        } else {
            const folders = ui.folders.map(f => folderHtml(f, g.groups.get(f.id) || [])).join('');
            const label = ui.folders.length ? `<div class="ntc-rootlabel">Unfiled · ${g.root.length}</div>` : '';
            scopeBarHtml = `<div class="ntc-scope-bar">
                <button class="ntc-scope-btn active" id="ntc-scope-all">All Notes <span class="ntc-scope-cnt">${allTabs.length}</span></button>
            </div>`;
            listBodyHtml = `${folders}${label}<div class="ntc-root">${g.root.map(itemHtml).join('')}</div>`;
        }
        return `<aside class="ntc-panel" id="ntc-panel">
            <div class="ntc-panel-head">
                <span class="ntc-panel-title">Journal · ${allTabs.length}</span>
                <button class="ntc-btn" id="ntc-add-folder" title="New folder">+ Folder</button>
                <button class="ntc-btn" id="ntc-add-note" title="New note">+ Note</button>
            </div>
            ${scopeBarHtml}
            <div class="ntc-list" id="ntc-list" tabindex="0">${listBodyHtml}</div>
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
            if (it.colors) {
                const hd = document.createElement('div');
                hd.className = 'nctx-header';
                hd.textContent = 'COLOR';
                parent.appendChild(hd);
                const swWrap = document.createElement('div');
                swWrap.className = 'nctx-swatches ntc-swatches';
                ITEM_COLORS.forEach(({ label, color }) => {
                    const sw = document.createElement('button');
                    sw.type = 'button';
                    sw.className = 'nctx-swatch' + (it.current === color ? ' active' : '');
                    sw.title = label;
                    sw.style.background = color;
                    sw.addEventListener('click', ev => { ev.stopPropagation(); closeMenu(); it.onPick(color); });
                    swWrap.appendChild(sw);
                });
                parent.appendChild(swWrap);
                const rm = document.createElement('button');
                rm.type = 'button';
                rm.className = 'nctx-remove ntc-color-remove';
                rm.textContent = '✕ Remove color';
                rm.addEventListener('click', ev => { ev.stopPropagation(); closeMenu(); it.onPick(null); });
                parent.appendChild(rm);
                return;
            }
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
            { label: 'Rename…', run: () => startTabRename(id) },
            { sep: true },
            { colors: true, current: t.color || null, onPick: c => setNotesColor([id], c) },
            { sep: true },
            { label: 'Close Tab', run: () => closeTabs([id]) },
            { label: 'Close Other Tabs', disabled: !s.others.length, run: () => closeTabs(s.others, id) },
            { label: 'Close Tabs to the Left', disabled: !s.left.length, run: () => closeTabs(s.left, id) },
            { label: 'Close Tabs to the Right', disabled: !s.right.length, run: () => closeTabs(s.right, id) },
            { sep: true },
            { label: 'Move to Folder', sub: folderSub([id]) },
            { sep: true },
            { label: 'Delete…', danger: true, run: () => deleteNotes([id]) },
        ]);
    }

    function itemMenu(x, y, id) {
        const t = find(id);
        if (!t) return;
        if (!ui.selected.has(id)) {
            ui.selected = new Set([id]);
            ui.anchorId = id;
            ui.activeFolderId = t.folderId || null;
            refreshPanel();
        }
        const ids = getTargetIds(id);
        const multi = ids.length > 1;
        const suf = multi ? ` (${ids.length})` : '';
        const items = [];
        if (!multi) {
            items.push({ label: C.isOpen(t) ? 'Open / Focus' : 'Open', run: () => activate(id) });
            items.push({ label: 'Rename…', run: () => startNoteRename(id) });
        }
        items.push({ label: `Duplicate${suf}`, run: () => dupNotes(ids) });
        items.push({ sep: true });
        items.push({ label: `Copy${suf}`, run: () => copyNotes(ids) });
        items.push({ label: `Cut${suf}`, run: () => cutNotes(ids) });
        if (hasClipboard()) items.push({ label: 'Paste here', run: () => pasteFromClipboard(t.folderId || null) });
        items.push({ sep: true });
        items.push({ label: `Move to Folder${suf}`, sub: folderSub(ids) });
        if (!multi) items.push({ label: t.pinned ? 'Unpin Tab' : 'Pin Tab', run: () => pinToggle(id) });
        items.push({ sep: true });
        items.push({ colors: true, current: multi ? null : (t.color || null), onPick: c => setNotesColor(ids, c) });
        items.push({ sep: true });
        items.push({ label: `Delete${suf}…`, danger: true, run: () => deleteNotes(ids) });
        showMenu(x, y, items);
    }

    function folderMenu(x, y, id) {
        const f = folderOf(id);
        if (!f) return;
        ui.activeFolderId = id;
        const items = [
            { label: 'New note in folder', run: () => newTab(id) },
            { label: 'Focus only this folder', run: () => setScope(id) },
            { label: 'Rename folder', run: () => { ui.renameFolder = id; refreshPanel(); } },
        ];
        if (hasClipboard()) items.push({ label: 'Paste into folder', run: () => pasteFromClipboard(id) });
        items.push({ sep: true });
        items.push({ colors: true, current: f.color || null, onPick: c => setFolderColor(id, c) });
        items.push({ sep: true });
        items.push({ label: 'Delete folder (notes move to root)', danger: true, run: () => deleteFolder(id) });
        showMenu(x, y, items);
    }

    function rootMenu(x, y) {
        ui.activeFolderId = null;
        const items = [
            { label: 'New note', run: () => newTab() },
            { label: 'New folder', run: addFolder },
        ];
        if (hasClipboard()) items.push({ sep: true }, { label: 'Paste to root', run: () => pasteFromClipboard(null) });
        showMenu(x, y, items);
    }

    // ── Wiring ──

    function clearMarks() {
        document.querySelectorAll('.drop-before,.drop-after,.drop,.drop-root,.fdrop-before,.fdrop-after').forEach(el =>
            el.classList.remove('drop-before', 'drop-after', 'drop', 'drop-root', 'fdrop-before', 'fdrop-after'));
    }
    function endDrag() { ui.dragIds = null; ui.dragBar = false; clearMarks(); document.querySelectorAll('.dragging').forEach(el => el.classList.remove('dragging')); }

    function wireBar() {
        const strip = $('ntc-tabs');
        if (!strip) return;
        const idOf = e => { const el = e.target.closest('.ntc-tab'); return el ? el.dataset.id : null; };

        wireTabInput(strip.querySelector('.ntc-tab-input'));

        strip.addEventListener('click', e => {
            if (e.target.closest('.ntc-tab-input')) return;
            const id = idOf(e);
            if (!id) return;
            if (e.target.closest('.ntc-tab-x')) { e.stopPropagation(); closeTabs([id]); return; }
            if (ui.renameTab === id) return;
            const cur = find(id);
            if (id === STATE.notesActiveTab && C.isOpen(cur)) return;
            activate(id);
        });
        strip.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
        strip.addEventListener('auxclick', e => { const id = idOf(e); if (id && e.button === 1) { e.preventDefault(); closeTabs([id]); } });
        strip.addEventListener('contextmenu', e => { const id = idOf(e); if (id) { e.preventDefault(); tabMenu(e, id); } });
        strip.addEventListener('scroll', () => { ui.tabScroll = strip.scrollLeft; });
        strip.addEventListener('wheel', e => {
            if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { strip.scrollLeft += e.deltaY; e.preventDefault(); }
        }, { passive: false });

        strip.addEventListener('dragstart', e => {
            if (ui.renameTab || e.target.closest('.ntc-tab-input')) { e.preventDefault(); return; }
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

        $('ntc-new')?.addEventListener('click', () => newTab(ui.scope !== 'all' ? ui.scope : null));
        $('ntc-panel-toggle')?.addEventListener('click', () => showPanel(!ui.panelOpen));
    }

    function wirePanel() {
        const p = $('ntc-panel');
        if (!p) return;
        const list = $('ntc-list');
        list.addEventListener('scroll', () => { ui.listScroll = list.scrollTop; });

        $('ntc-add-folder')?.addEventListener('click', addFolder);
        $('ntc-add-note')?.addEventListener('click', () => newTab(ui.scope !== 'all' ? ui.scope : null));
        $('ntc-scope-all')?.addEventListener('click', () => setScope('all'));

        const input = p.querySelector('.ntc-finput');
        if (input) {
            let done = false;
            const finish = ok => {
                if (done) return;
                done = true;
                if (input.dataset.finput) renameFolder(input.dataset.finput, ok ? input.value : '');
                else if (input.dataset.ninput) finishNoteRename(input.dataset.ninput, ok ? input.value : '');
            };
            input.focus(); input.select();
            input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); finish(true); } else if (e.key === 'Escape') { e.preventDefault(); finish(false); } });
            input.addEventListener('blur', () => finish(true));
            input.addEventListener('click', e => e.stopPropagation());
            input.addEventListener('mousedown', e => e.stopPropagation());
            input.addEventListener('dblclick', e => e.stopPropagation());
        }

        p.addEventListener('mousedown', e => {
            if (e.detail >= 2 && !e.target.closest('.ntc-finput, button, input')) e.preventDefault();
        });

        p.addEventListener('click', e => {
            if (dnd.suppressClick) { dnd.suppressClick = false; return; }
            const fadd = e.target.closest('[data-fadd]');
            if (fadd) { e.stopPropagation(); newTab(fadd.dataset.fadd); return; }
            const more = e.target.closest('[data-more]');
            if (more) { e.stopPropagation(); const r = more.getBoundingClientRect(); itemMenu(r.left, r.bottom + 2, more.dataset.more); return; }
            const fmore = e.target.closest('[data-fmore]');
            if (fmore) { e.stopPropagation(); const r = fmore.getBoundingClientRect(); folderMenu(r.left, r.bottom + 2, fmore.dataset.fmore); return; }
            const fh = e.target.closest('.ntc-fhead');
            if (fh) {
                if (e.target.closest('.ntc-finput')) return;
                toggleFolder(fh.dataset.fhead);
                return;
            }
            const it = e.target.closest('.ntc-item');
            if (!it) {
                if (e.target.closest('.ntc-list')) {
                    ui.activeFolderId = null;
                    if (ui.selected.size) { ui.selected.clear(); refreshPanel(); }
                    $('ntc-list')?.focus({ preventScroll: true });
                }
                return;
            }
            const id = it.dataset.id;
            const note = find(id);
            ui.activeFolderId = note?.folderId || null;
            if (e.shiftKey) {
                e.preventDefault();
                const vis = C.visibleNoteIds(tabs(), ui.folders, ui.scope);
                const anchor = (ui.anchorId && vis.includes(ui.anchorId)) ? ui.anchorId : (STATE.notesActiveTab || id);
                ui.anchorId = anchor;
                ui.selected = new Set(C.rangeSelect(vis, anchor, id));
                refreshPanel();
                $('ntc-list')?.focus({ preventScroll: true });
                return;
            }
            if (e.ctrlKey || e.metaKey) {
                ui.selected.has(id) ? ui.selected.delete(id) : ui.selected.add(id);
                ui.anchorId = id;
                refreshPanel();
                $('ntc-list')?.focus({ preventScroll: true });
                return;
            }
            if (e.detail >= 2 || ui.renameNote === id) return;
            ui.selected.clear();
            ui.anchorId = id;
            activate(id);
            setTimeout(() => { if (!ui.renameNote && !ui.renameFolder) $('ntc-list')?.focus({ preventScroll: true }); }, 0);
        });
        p.addEventListener('dblclick', e => {
            const fh = e.target.closest('.ntc-fhead');
            if (fh && !e.target.closest('.ntc-caret, .ntc-finput, button')) {
                ui.renameNote = null;
                ui.renameTab = null;
                ui.renameFolder = fh.dataset.fhead;
                refreshPanel();
                return;
            }
            const it = e.target.closest('.ntc-item');
            if (it && !e.target.closest('.ntc-finput, button')) {
                e.preventDefault();
                e.stopPropagation();
                startNoteRename(it.dataset.id);
            }
        });
        p.addEventListener('contextmenu', e => {
            const it = e.target.closest('.ntc-item');
            if (it) { e.preventDefault(); $('ntc-list')?.focus({ preventScroll: true }); itemMenu(e.clientX, e.clientY, it.dataset.id); return; }
            const fh = e.target.closest('.ntc-fhead');
            if (fh) { e.preventDefault(); $('ntc-list')?.focus({ preventScroll: true }); folderMenu(e.clientX, e.clientY, fh.dataset.fhead); return; }
            if (e.target.closest('.ntc-list')) { e.preventDefault(); $('ntc-list')?.focus({ preventScroll: true }); rootMenu(e.clientX, e.clientY); }
        });

        // Journal drag & drop uses pointer events (threshold, ghost, drop line) — see the DND section below.
        p.addEventListener('pointerdown', dndPointerDown);

        // Tabs dragged from the tab bar (HTML5 DnD) can still be dropped into a folder / the root list.
        p.addEventListener('dragover', e => {
            if (!ui.dragBar || !ui.dragIds || !e.target.closest('.ntc-list')) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            clearMarks();
            const folder = e.target.closest('.ntc-folder');
            if (folder) folder.querySelector('.ntc-fhead').classList.add('drop');
            else list.classList.add('drop-root');
        });
        p.addEventListener('drop', e => {
            if (!ui.dragBar || !ui.dragIds || !e.target.closest('.ntc-list')) return;
            e.preventDefault();
            const folder = e.target.closest('.ntc-folder');
            const ids = ui.dragIds;
            endDrag();
            moveTo(ids, folder ? folder.dataset.folder : null);
        });
    }

    // ── DND: pointer-based drag & drop for the journal (notes and folders) ──

    const DRAG_THRESHOLD = 6; // px (> 5px) of movement before a press becomes a drag (plain clicks stay clicks)
    const EDGE = 28;          // px from the list edge that triggers auto-scroll
    const dnd = { pending: null, active: null, target: null, ghost: null, suppressClick: false, raf: 0, lastY: 0 };

    function dndPointerDown(e) {
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
        if (e.target.closest('button, input, textarea, .ntc-finput')) return;
        const it = e.target.closest('.ntc-item');
        const fh = it ? null : e.target.closest('.ntc-fhead');
        if (!it && !fh) return;
        dnd.pending = { x: e.clientX, y: e.clientY, kind: it ? 'note' : 'folder', id: it ? it.dataset.id : fh.dataset.fhead };
        window.addEventListener('pointermove', dndMove);
        window.addEventListener('pointerup', dndUp);
        window.addEventListener('pointercancel', dndCancel);
        window.addEventListener('keydown', dndKey, true);
    }

    function dndBegin(x, y) {
        const p = dnd.pending;
        const ids = p.kind === 'note' ? (ui.selected.has(p.id) && ui.selected.size > 1 ? [...ui.selected] : [p.id]) : [p.id];
        dnd.active = { kind: p.kind, ids };
        closeMenu();
        const g = document.createElement('div');
        g.className = 'ntc-ghost';
        let label;
        if (p.kind === 'folder') {
            const f = folderOf(p.id);
            label = `${FOLDER_SVG}<span>${esc(f ? f.name : 'Folder')}</span>`;
        } else {
            const t = find(p.id);
            const tp = titleParts(t ? nameOf(t) : '');
            label = `${tp.flag}<span>${esc(tp.label)}</span>${ids.length > 1 ? `<b>${ids.length}</b>` : ''}`;
        }
        g.innerHTML = label;
        document.body.appendChild(g);
        dnd.ghost = g;
        document.body.classList.add('ntc-dragging');
        const sel = p.kind === 'note'
            ? ids.map(id => `.ntc-item[data-id="${CSS.escape(id)}"]`).join(',')
            : `.ntc-folder[data-folder="${CSS.escape(p.id)}"]`;
        document.querySelectorAll(sel).forEach(el => el.classList.add('dragging'));
        dndPlace(x, y);
    }

    function dndMove(e) {
        if (!dnd.pending) return;
        if (!dnd.active) {
            if (Math.hypot(e.clientX - dnd.pending.x, e.clientY - dnd.pending.y) < DRAG_THRESHOLD) return;
            dndBegin(e.clientX, e.clientY);
        }
        e.preventDefault();
        dndPlace(e.clientX, e.clientY);
    }

    function dndPlace(x, y) {
        if (dnd.ghost) dnd.ghost.style.transform = `translate(${x + 14}px, ${y + 10}px)`;
        dnd.lastY = y;
        dnd.target = dndHit(x, y);
        clearMarks();
        const t = dnd.target;
        if (t) {
            if (t.type === 'line') t.el.classList.add(t.after ? 'drop-after' : 'drop-before');
            else if (t.type === 'folder') t.el.classList.add('drop');
            else if (t.type === 'root') $('ntc-list')?.classList.add('drop-root');
            else if (t.type === 'fline') t.el.classList.add(t.after ? 'fdrop-after' : 'fdrop-before');
        }
        if (!dnd.raf) dnd.raf = requestAnimationFrame(dndAutoScroll);
    }

    function dndAutoScroll() {
        dnd.raf = 0;
        const list = $('ntc-list');
        if (!dnd.active || !list) return;
        const r = list.getBoundingClientRect();
        const dy = dnd.lastY < r.top + EDGE ? -8 : dnd.lastY > r.bottom - EDGE ? 8 : 0;
        if (dy) { list.scrollTop += dy; dnd.raf = requestAnimationFrame(dndAutoScroll); }
    }

    /** Where would the dragged thing land under (x, y)? */
    function dndHit(x, y) {
        const list = $('ntc-list');
        const el = document.elementFromPoint(x, y);
        if (!list || !el || !list.contains(el)) return null;
        const a = dnd.active;
        if (a.kind === 'folder') {
            const fEl = el.closest('.ntc-folder');
            if (!fEl || fEl.dataset.folder === a.ids[0]) return null;
            const r = fEl.getBoundingClientRect();
            return { type: 'fline', el: fEl, targetId: fEl.dataset.folder, after: y > r.top + r.height / 2 };
        }
        const item = el.closest('.ntc-item');
        if (item) {
            if (a.ids.includes(item.dataset.id)) return null;
            const r = item.getBoundingClientRect();
            const fEl = item.closest('.ntc-folder');
            const fid = fEl ? fEl.dataset.folder : (ui.scope !== 'all' ? ui.scope : null);
            return { type: 'line', el: item, anchorId: item.dataset.id, after: y > r.top + r.height / 2, folderId: fid };
        }
        const fEl = el.closest('.ntc-folder');
        if (fEl) return { type: 'folder', el: fEl.querySelector('.ntc-fhead'), folderId: fEl.dataset.folder };
        return { type: 'root', folderId: ui.scope !== 'all' ? ui.scope : null };
    }

    function dndCleanup() {
        window.removeEventListener('pointermove', dndMove);
        window.removeEventListener('pointerup', dndUp);
        window.removeEventListener('pointercancel', dndCancel);
        window.removeEventListener('keydown', dndKey, true);
        if (dnd.raf) cancelAnimationFrame(dnd.raf);
        if (dnd.ghost) dnd.ghost.remove();
        document.body.classList.remove('ntc-dragging');
        document.querySelectorAll('.ntc-item.dragging, .ntc-folder.dragging').forEach(el => el.classList.remove('dragging'));
        clearMarks();
        dnd.pending = null; dnd.active = null; dnd.target = null; dnd.ghost = null; dnd.raf = 0;
    }

    function dndCancel() {
        const wasDragging = !!dnd.active;
        dndCleanup();
        if (wasDragging) { dnd.suppressClick = true; setTimeout(() => { dnd.suppressClick = false; }, 0); }
    }
    function dndKey(e) { if (e.key === 'Escape' && dnd.active) { e.preventDefault(); e.stopPropagation(); dndCancel(); } }

    function dndUp() {
        const a = dnd.active, t = dnd.target;
        dndCancel();
        if (!a || !t) return;
        if (a.kind === 'folder') {
            const next = C.moveFolder(ui.folders, a.ids[0], t.targetId, t.after);
            if (next !== ui.folders) { ui.folders = next; saveFolders(); refreshPanel(); }
            return;
        }
        const folder = t.folderId ? folderOf(t.folderId) : null;
        const before = a.ids.map(find).filter(Boolean);
        const changedFolder = before.some(n => (n.folderId || null) !== (folder ? folder.id : null));
        if (folder && folder.collapsed) { ui.folders = ui.folders.map(x => (x.id === folder.id ? { ...x, collapsed: false } : x)); saveFolders(); }
        ui.selected.clear();
        commit(all => C.placeNotes(all, a.ids, folder, t.type === 'line' ? t.anchorId : null, !!t.after, ui.folders.map(f => f.id)));
        if (changedFolder) notify(folder ? `Moved to "${folder.name}"` : 'Moved to root', 'success');
    }

    function wire() {
        closeMenu();
        endDrag();
        dndCancel();
        wireBar();
        wirePanel();
        $('notes-editor')?.addEventListener('blur', () => { if (typeof _saveActiveTab === 'function') _saveActiveTab(); });
        $('notes-save-btn')?.addEventListener('click', () => setTimeout(refreshPanel, 0));
        if (!window.__ntcFlushBound) {
            window.__ntcFlushBound = true;
            const flush = () => { if ($('notes-editor') && typeof _saveActiveTab === 'function') _saveActiveTab(); };
            window.addEventListener('beforeunload', flush);
            document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
            document.addEventListener('keydown', onListKeyDown);
        }
    }

    function onListKeyDown(e) {
        if (STATE.currentView !== 'notes') return;
        const panel = $('ntc-panel');
        if (!panel || !panel.contains(document.activeElement)) return;
        if (e.target && e.target.closest('input, textarea, [contenteditable="true"]')) return;
        if ($('ntc-confirm-overlay') || $('ntc-menu')) return;

        const mod = e.ctrlKey || e.metaKey;
        const k = e.key.toLowerCase();

        if (mod && k === 'a') {
            e.preventDefault();
            const vis = C.visibleNoteIds(tabs(), ui.folders, ui.scope);
            ui.selected = new Set(vis);
            ui.anchorId = vis[0] || null;
            refreshPanel();
            $('ntc-list')?.focus({ preventScroll: true });
        } else if (e.key === 'Escape') {
            if (ui.selected.size || ui.clipboard?.mode === 'cut') {
                e.preventDefault();
                if (ui.selected.size) ui.selected.clear();
                else if (ui.clipboard?.mode === 'cut') ui.clipboard = null;
                refreshPanel();
            }
        } else if (mod && k === 'c') {
            const ids = getTargetIds();
            if (ids.length) { e.preventDefault(); copyNotes(ids); }
        } else if (mod && k === 'x') {
            const ids = getTargetIds();
            if (ids.length) { e.preventDefault(); cutNotes(ids); }
        } else if (mod && k === 'v') {
            if (hasClipboard()) { e.preventDefault(); pasteFromClipboard(); }
        } else if (mod && k === 'd') {
            const ids = getTargetIds();
            if (ids.length) { e.preventDefault(); dupNotes(ids); }
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
            const ids = getTargetIds();
            if (ids.length) { e.preventDefault(); deleteNotes(ids); }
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
