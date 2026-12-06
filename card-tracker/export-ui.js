/* ═══════════════════════════════════════════
 * EXPORT UI — Global top-bar Export popover + per-tab compact Export triggers.
 * Uses ExportCore for formatting. Does not alter existing view logic.
 * ═══════════════════════════════════════════ */
(function () {
    'use strict';

    const E = window.ExportCore;
    if (!E) { console.error('[Export] export-core.js must be loaded before export-ui.js'); return; }

    const $ = id => document.getElementById(id);
    const readJson = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
    const notify = (m, t) => (typeof toast === 'function' ? toast(m, t) : console.log('[Export]', m));

    function downloadFile(filename, content, mime) {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        notify(`Exported ${filename}`, 'success');
    }

    function emptyNotice(label) {
        notify(`${label} is empty — nothing to export`, 'info');
    }

    function flushNotesIfOpen() {
        if (typeof STATE !== 'undefined' && STATE.currentView === 'notes' && typeof _saveActiveTab === 'function') {
            _saveActiveTab();
        }
    }

    // ── Data collectors ──

    function getWorkspaceRecords() {
        return readJson('ct_bw_records', []);
    }

    function getMinicData(onlyCurrent) {
        const tabs = (typeof STATE !== 'undefined' && STATE.minicTabs) || readJson('ct_minic_tabs', [{ id: 'main', name: 'Main' }]);
        const profiles = (typeof STATE !== 'undefined' && STATE.minicBins) || readJson('ct_minic_bins', []);
        if (!onlyCurrent) return { tabs, profiles, label: 'minic-all' };

        const activeTab = (typeof STATE !== 'undefined' && STATE.minicActiveTab) || 'main';
        const inTab = profiles.filter(p => (p.tab || 'main') === activeTab);
        const filter = (typeof STATE !== 'undefined' && STATE.minicTagFilter) || 'all';
        const q = ($('mn-search')?.value || '').trim();
        let filtered = inTab;
        if (window.MinicCore && typeof window.MinicCore.filterProfiles === 'function') {
            const infoFn = c => (typeof BIN_CACHE !== 'undefined' ? BIN_CACHE[String(c.number || '').replace(/\D/g, '').slice(0, 6)] : null);
            filtered = window.MinicCore.filterProfiles(inTab, { status: filter, query: q, infoFn }).map(r => ({ ...r.profile, cards: r.cards }));
        }
        const tName = (tabs.find(t => t.id === activeTab)?.name || activeTab).toLowerCase().replace(/[^a-z0-9]+/g, '-');
        return { tabs: tabs.filter(t => t.id === activeTab), profiles: filtered, label: `minic-${tName || 'tab'}` };
    }

    function getDocsData(onlyCurrent) {
        const docs = (typeof STATE !== 'undefined' && STATE.docs) || readJson('ct_docs', []);
        if (!onlyCurrent) return { docs, label: 'documents-all' };
        const q = ($('dc-search')?.value || (typeof STATE !== 'undefined' && STATE.search) || '').trim().toLowerCase();
        const filtered = q
            ? docs.filter(d => JSON.stringify(d).toLowerCase().includes(q))
            : docs;
        return { docs: filtered, label: q ? 'documents-filtered' : 'documents' };
    }

    function getNotesData(scopeMode) {
        flushNotesIfOpen();
        const tabs = (typeof STATE !== 'undefined' && STATE.notesTabs) || readJson('ct_notes_tabs', []);
        const folders = readJson('ct_notes_folders_v2', []);
        if (scopeMode === 'current') {
            const actId = (typeof STATE !== 'undefined' && STATE.notesActiveTab) || tabs[0]?.id;
            const cur = tabs.find(t => t.id === actId);
            const slug = (cur?.title || 'note').toLowerCase().replace(/[^a-z0-9а-яё]+/gi, '-').replace(/^-|-$/g, '') || 'note';
            return { tabs: cur ? [cur] : [], folders: [], label: `note-${slug}` };
        }
        if (scopeMode === 'scope') {
            const sc = readJson('ct_notes_scope_v1', 'all');
            if (sc && sc !== 'all') {
                const f = folders.find(x => x.id === sc);
                const list = tabs.filter(t => t.folderId === sc);
                const slug = (f?.name || 'folder').toLowerCase().replace(/[^a-z0-9а-яё]+/gi, '-').replace(/^-|-$/g, '') || 'folder';
                return { tabs: list, folders: f ? [f] : [], label: `notes-${slug}` };
            }
        }
        return { tabs, folders, label: 'notes-all' };
    }

    // ── Export runners ──

    function runExport(target, format) {
        const ts = E.stampSlug();
        const jsonDl = (name, obj) => downloadFile(`${name}-${ts}.json`, JSON.stringify(obj, null, 2), 'application/json');

        if (target === 'all') {
            flushNotesIfOpen();
            const st = typeof STATE !== 'undefined' ? STATE : {};
            const payload = {
                version: '2.1',
                exportedAt: new Date().toISOString(),
                workspace: getWorkspaceRecords(),
                minicTabs: st.minicTabs || readJson('ct_minic_tabs', []),
                minicBins: st.minicBins || readJson('ct_minic_bins', []),
                cards: st.cards || [],
                docs: st.docs || [],
                trash: st.trash || [],
                trashCards: st.trashCards || [],
                notesTabs: st.notesTabs || [],
                notesFolders: readJson('ct_notes_folders_v2', []),
                promptsTabs: readJson('ct_prompts_tabs', []),
                vaultTabs: readJson('ct_vault_tabs_v1', []),
                vaultRows: readJson('ct_vault_rows_v1', []),
                binDbMerchants: st.binDbMerchants || readJson('ct_bin_db_merchants', []),
                binDbArchived: st.binDbArchivedBatches || readJson('ct_bin_db_archived', []),
                countries: st.countries || [],
                settings: st.settings || {},
            };
            if (format === 'txt') {
                const txt = E.projectToTxt(payload);
                if (!txt.trim()) return emptyNotice('Project');
                return downloadFile(`card-tracker-all-${ts}.txt`, txt, 'text/plain;charset=utf-8');
            }
            return jsonDl('card-tracker-all', payload);
        }

        if (target === 'workspace') {
            const recs = getWorkspaceRecords();
            if (!recs.length) return emptyNotice('Workspace');
            if (format === 'txt') return downloadFile(`workspace-${ts}.txt`, E.workspaceToTxt(recs), 'text/plain;charset=utf-8');
            return jsonDl('workspace', { exportedAt: new Date().toISOString(), count: recs.length, records: recs });
        }

        if (target === 'minic-current' || target === 'minic-all') {
            const d = getMinicData(target === 'minic-current');
            const totalCards = d.profiles.reduce((s, p) => s + (p.cards?.length || 0), 0);
            if (!d.profiles.length && !totalCards) return emptyNotice('Minic');
            if (format === 'txt') return downloadFile(`${d.label}-${ts}.txt`, E.minicToTxt(d.profiles, d.tabs), 'text/plain;charset=utf-8');
            return jsonDl(d.label, { exportedAt: new Date().toISOString(), tabs: d.tabs, profiles: d.profiles });
        }

        if (target === 'documents-current' || target === 'documents-all') {
            const d = getDocsData(target === 'documents-current');
            if (!d.docs.length) return emptyNotice('Documents');
            if (format === 'txt') return downloadFile(`${d.label}-${ts}.txt`, E.docsToTxt(d.docs), 'text/plain;charset=utf-8');
            return jsonDl(d.label, { exportedAt: new Date().toISOString(), count: d.docs.length, docs: d.docs });
        }

        if (target === 'notes-current' || target === 'notes-scope' || target === 'notes-all') {
            const d = getNotesData(target.replace('notes-', ''));
            if (!d.tabs.length) return emptyNotice('Notes');
            if (target === 'notes-current' && !E.plainHtml(d.tabs[0].content) && format !== 'json') return emptyNotice('Current note');
            if (format === 'txt') return downloadFile(`${d.label}-${ts}.txt`, E.notesToTxt(d.tabs, d.folders), 'text/plain;charset=utf-8');
            return jsonDl(d.label, { exportedAt: new Date().toISOString(), folders: d.folders, notes: d.tabs });
        }

        if (target === 'bin-db') {
            const merchants = (typeof STATE !== 'undefined' && STATE.binDbMerchants) || readJson('ct_bin_db_merchants', []);
            if (!merchants.length) return emptyNotice('BIN Database');
            if (format === 'txt') return downloadFile(`bin-database-${ts}.txt`, E.binDbToTxt(merchants), 'text/plain;charset=utf-8');
            return jsonDl('bin-database', { exportedAt: new Date().toISOString(), merchants });
        }

        if (target === 'prompts') {
            const prompts = readJson('ct_prompts_tabs', []);
            if (!prompts.length) return emptyNotice('Prompts');
            if (format === 'txt') return downloadFile(`prompts-${ts}.txt`, E.notesToTxt(prompts), 'text/plain;charset=utf-8');
            return jsonDl('prompts', { exportedAt: new Date().toISOString(), prompts });
        }

        if (target === 'vault') {
            const tabs = readJson('ct_vault_tabs_v1', []);
            const rows = readJson('ct_vault_rows_v1', []);
            if (!rows.length) return emptyNotice('Vault');
            if (format === 'txt') return downloadFile(`vault-${ts}.txt`, E.vaultToTxt(rows, tabs), 'text/plain;charset=utf-8');
            return jsonDl('vault', { exportedAt: new Date().toISOString(), tabs, rows });
        }
    }

    // ── Popover menu builder ──

    let activePopover = null;
    let dismissPopover = null;

    function closePopover() {
        if (activePopover) { activePopover.remove(); activePopover = null; }
        if (dismissPopover) { dismissPopover(); dismissPopover = null; }
    }

    function openPopover(anchorEl, sections, alignRight) {
        if (activePopover && activePopover._anchor === anchorEl) { closePopover(); return; }
        closePopover();
        const menu = document.createElement('div');
        menu.className = 'ct-exp-menu';
        menu._anchor = anchorEl;

        sections.forEach((sec, idx) => {
            if (idx > 0) {
                const sep = document.createElement('div');
                sep.className = 'ct-exp-sep';
                menu.appendChild(sep);
            }
            if (sec.heading) {
                const hd = document.createElement('div');
                hd.className = 'ct-exp-head';
                hd.textContent = sec.heading;
                menu.appendChild(hd);
            }
            sec.rows.forEach(r => {
                const row = document.createElement('div');
                row.className = 'ct-exp-row';
                if (r.formats) {
                    const lbl = document.createElement('span');
                    lbl.className = 'ct-exp-lbl';
                    lbl.textContent = r.label;
                    row.appendChild(lbl);
                    const pills = document.createElement('span');
                    pills.className = 'ct-exp-pills';
                    r.formats.forEach(([fmt, title]) => {
                        const b = document.createElement('button');
                        b.type = 'button';
                        b.className = 'ct-exp-fmt';
                        b.textContent = title || fmt.toUpperCase();
                        b.addEventListener('click', ev => { ev.stopPropagation(); closePopover(); runExport(r.target, fmt); });
                        pills.appendChild(b);
                    });
                    row.appendChild(pills);
                } else {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = 'ct-exp-full';
                    b.innerHTML = `<span>${r.label}</span><span class="ct-exp-badge">${(r.format || 'JSON').toUpperCase()}</span>`;
                    b.addEventListener('click', ev => { ev.stopPropagation(); closePopover(); runExport(r.target, r.format || 'json'); });
                    row.appendChild(b);
                }
                menu.appendChild(row);
            });
        });

        document.body.appendChild(menu);
        activePopover = menu;

        const rect = anchorEl.getBoundingClientRect();
        const mw = menu.offsetWidth;
        const mh = menu.offsetHeight;
        let left = alignRight ? rect.right - mw : rect.left;
        left = Math.max(8, Math.min(left, window.innerWidth - mw - 8));
        let top = rect.bottom + 4;
        if (top + mh > window.innerHeight - 8) top = Math.max(8, rect.top - mh - 4);
        menu.style.left = left + 'px';
        menu.style.top = top + 'px';

        const onDown = ev => { if (!menu.contains(ev.target) && !anchorEl.contains(ev.target)) closePopover(); };
        const onKey = ev => { if (ev.key === 'Escape') closePopover(); };
        setTimeout(() => {
            document.addEventListener('mousedown', onDown, true);
            document.addEventListener('keydown', onKey, true);
            window.addEventListener('resize', closePopover);
        }, 0);
        dismissPopover = () => {
            document.removeEventListener('mousedown', onDown, true);
            document.removeEventListener('keydown', onKey, true);
            window.removeEventListener('resize', closePopover);
        };
    }

    function currentViewSection() {
        const view = typeof STATE !== 'undefined' ? STATE.currentView : 'all-cards';
        const fmts = [['txt', 'TXT'], ['json', 'JSON']];
        const map = {
            'all-cards': { label: 'Current: Workspace', target: 'workspace', formats: fmts },
            'minic-bins': { label: 'Current: Minic (active tab)', target: 'minic-current', formats: fmts },
            'global-docs': { label: 'Current: Documents', target: 'documents-current', formats: fmts },
            'notes': { label: 'Current: Active Note', target: 'notes-current', formats: fmts },
            'bin-db-view': { label: 'Current: BIN Database', target: 'bin-db', formats: fmts },
            'prompts': { label: 'Current: Prompts', target: 'prompts', formats: fmts },
            'vault': { label: 'Current: Vault', target: 'vault', formats: fmts },
        };
        return map[view] || null;
    }

    function globalSections() {
        const cur = currentViewSection();
        const fmts = [['txt', 'TXT'], ['json', 'JSON']];
        const sections = [];
        if (cur) sections.push({ heading: 'Active Tab', rows: [cur] });
        sections.push({
            heading: 'Export Scope',
            rows: [
                { label: 'Whole Project', target: 'all', formats: fmts },
                { label: 'Workspace', target: 'workspace', formats: fmts },
                { label: 'Minic (all tabs)', target: 'minic-all', formats: fmts },
                { label: 'Documents', target: 'documents-all', formats: fmts },
                { label: 'Notes (all)', target: 'notes-all', formats: fmts },
                { label: 'Vault', target: 'vault', formats: fmts },
            ],
        });
        return sections;
    }

    function localSections(scope) {
        const fmts = [['txt', 'TXT'], ['json', 'JSON']];
        if (scope === 'minic') {
            return [{
                heading: 'Minic Export',
                rows: [
                    { label: 'Current tab / filter', target: 'minic-current', formats: fmts },
                    { label: 'All Minic tabs', target: 'minic-all', formats: fmts },
                ],
            }];
        }
        if (scope === 'notes') {
            const hasFolder = readJson('ct_notes_scope_v1', 'all') !== 'all';
            return [{
                heading: 'Notes Export',
                rows: [
                    { label: 'Current note', target: 'notes-current', formats: fmts },
                    ...(hasFolder ? [{ label: 'Current folder', target: 'notes-scope', formats: fmts }] : []),
                    { label: 'All Notes', target: 'notes-all', formats: fmts },
                ],
            }];
        }
        if (scope === 'documents') {
            return [{
                heading: 'Documents Export',
                rows: [
                    { label: 'Current / filtered', target: 'documents-current', formats: fmts },
                    { label: 'All Documents', target: 'documents-all', formats: fmts },
                ],
            }];
        }
        if (scope === 'workspace') {
            return [{
                heading: 'Workspace Export',
                rows: [{ label: 'Workspace records', target: 'workspace', formats: fmts }],
            }];
        }
        return globalSections();
    }

    // ── Sync topbar title & inject per-tab Export triggers ──

    function syncTopbarTitle() {
        const el = $('ct-topbar-title');
        if (!el) return;
        const active = document.querySelector('.tn-tab.active .tn-label') || document.querySelector('.tn-tab.active');
        el.textContent = active ? active.textContent.trim() : 'Card Tracker';
    }

    const EXP_ICON = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.5v8M5 7.5L8 10.5l3-3M3 13.5h10"/></svg>';

    function makeLocalBtn(cls, scope) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `${cls} ct-local-exp`;
        b.dataset.expScope = scope;
        b.title = `Export ${scope}`;
        b.innerHTML = `${EXP_ICON}<span>Export</span>`;
        b.addEventListener('click', e => {
            e.stopPropagation();
            openPopover(b, localSections(scope), scope === 'notes' || scope === 'documents' || scope === 'workspace');
        });
        return b;
    }

    function ensureTabTriggers() {
        syncTopbarTitle();
        const bw = document.querySelector('#content-area .bw-actions');
        if (bw && !bw.querySelector('.ct-local-exp')) {
            const rm = $('bw-remove');
            bw.insertBefore(makeLocalBtn('bw-btn', 'workspace'), rm || null);
        }
        const mn = document.querySelector('#content-area .mn-toolbar');
        if (mn && !mn.querySelector('.ct-local-exp')) {
            const sb = mn.querySelector('.mn-search-box');
            mn.insertBefore(makeLocalBtn('mn-btn btn btn--ghost', 'minic'), sb || null);
        }
        const dc = document.querySelector('#content-area .dc-toolbar');
        if (dc && !dc.querySelector('.ct-local-exp')) {
            dc.appendChild(makeLocalBtn('dc-btn', 'documents'));
        }
        const nt = document.querySelector('#content-area .ntc-bar-tools');
        if (nt && !nt.querySelector('.ct-local-exp')) {
            nt.insertBefore(makeLocalBtn('nt-tool-btn', 'notes'), nt.firstChild);
        }
    }

    function init() {
        const btn = $('ct-export-btn');
        if (btn) {
            btn.addEventListener('click', e => {
                e.stopPropagation();
                openPopover(btn, globalSections(), true);
            });
        }
        const area = $('content-area');
        if (area) {
            new MutationObserver(() => ensureTabTriggers()).observe(area, { childList: true });
        }
        document.querySelectorAll('.tn-tab').forEach(t => t.addEventListener('click', () => setTimeout(syncTopbarTitle, 0)));
        window.addEventListener('hashchange', () => setTimeout(syncTopbarTitle, 0));
        ensureTabTriggers();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();

    window.ExportUI = { runExport, ensureTabTriggers };
})();
