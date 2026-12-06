/* ═══════════════════════════════════════════
 * VAULT — ultra-dense inline credential table
 * Uses VaultCore (vault-core.js) + localStorage (ct_vault_tabs_v1 / ct_vault_rows_v1)
 * ═══════════════════════════════════════════ */
(function () {
    'use strict';

    const TABS_KEY = 'ct_vault_tabs_v1';
    const ROWS_KEY = 'ct_vault_rows_v1';

    let _activeTab = 'all';
    let _query = '';
    let _addingTab = false;
    let _editing = null; // { id, field }
    let _rendering = false;

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function writeJson(key, val) {
        try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    }

    function getTabs() {
        const saved = readJson(TABS_KEY, null);
        if (Array.isArray(saved) && saved.length) return saved;
        const def = window.VaultCore ? window.VaultCore.DEFAULT_TABS.slice() : [
            { id: 'proxy', name: 'Proxy' },
            { id: 'sms', name: 'SMS' },
            { id: 'services', name: 'Services' },
        ];
        writeJson(TABS_KEY, def);
        return def;
    }

    function saveTabs(tabs) {
        writeJson(TABS_KEY, tabs);
        if (typeof STATE !== 'undefined') STATE.vaultTabs = tabs;
    }

    function getRows() {
        const saved = readJson(ROWS_KEY, null);
        return Array.isArray(saved) ? saved : [];
    }

    function saveRows(rows) {
        writeJson(ROWS_KEY, rows);
        if (typeof STATE !== 'undefined') STATE.vaultRows = rows;
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function fallbackCatId(tabs) {
        if (_activeTab !== 'all' && tabs.some(t => t.id === _activeTab)) return _activeTab;
        return tabs[0] ? tabs[0].id : 'services';
    }

    function addEmptyRow() {
        const tabs = getTabs();
        const rows = getRows();
        const id = window.VaultCore ? window.VaultCore.uid('vr') : ('vr_' + Date.now());
        const row = {
            id,
            catId: fallbackCatId(tabs),
            service: '',
            login: '',
            password: '',
            note: '',
            updatedAt: Date.now(),
        };
        rows.push(row);
        saveRows(rows);
        _editing = null;
        renderVault();
        const inp = document.querySelector(`.vl-row[data-id="${id}"] .vl-svc-input`);
        if (inp) inp.focus();
    }

    function insertParsedItems(items, targetRowId) {
        if (!items || !items.length) return false;
        const tabs = getTabs();
        const rows = getRows();
        const catId = fallbackCatId(tabs);

        if (targetRowId && items.length === 1) {
            const idx = rows.findIndex(r => r.id === targetRowId);
            if (idx !== -1) {
                const it = items[0];
                rows[idx] = {
                    ...rows[idx],
                    service: it.service || rows[idx].service,
                    login: it.login || rows[idx].login,
                    password: it.password || rows[idx].password,
                    note: it.note || rows[idx].note,
                    updatedAt: Date.now(),
                };
                saveRows(rows);
                _editing = null;
                renderVault();
                return true;
            }
        }

        items.forEach((it, i) => {
            rows.push({
                id: (window.VaultCore ? window.VaultCore.uid('vr') : 'vr_' + Date.now()) + '_' + i,
                catId,
                service: it.service || '',
                login: it.login || '',
                password: it.password || '',
                note: it.note || '',
                updatedAt: Date.now(),
            });
        });
        saveRows(rows);
        _editing = null;
        renderVault();
        return true;
    }

    function showCopiedBadge(cellEl) {
        if (!cellEl) return;
        const old = cellEl.querySelector('.vl-copied-badge');
        if (old) old.remove();
        const badge = document.createElement('span');
        badge.className = 'vl-copied-badge';
        badge.textContent = 'Copied';
        cellEl.appendChild(badge);
        setTimeout(() => { if (badge.parentNode) badge.remove(); }, 1100);
    }

    function renderCredCell(row, field, placeholder) {
        const isEdit = _editing && _editing.id === row.id && _editing.field === field;
        const val = row[field] || '';
        if (isEdit) {
            return `<div class="vl-td vl-cred-cell" data-field="${field}">` +
                `<input type="text" class="vl-cred-input" data-edit-id="${esc(row.id)}" data-edit-field="${field}" value="${esc(val)}" placeholder="${placeholder}">` +
                `</div>`;
        }
        return `<div class="vl-td vl-cred-cell" data-copy-field="${field}" title="${val ? 'Click to copy · Double-click to edit' : 'Click to edit'}">` +
            `<span class="vl-cred-val${val ? '' : ' is-empty'}">${val ? esc(val) : placeholder}</span>` +
            `<button type="button" class="vl-edit-ico" data-start-edit="${field}" title="Edit">✎</button>` +
            `</div>`;
    }

    function renderVault() {
        const area = document.getElementById('content-area');
        if (!area) return;
        const bar = document.getElementById('stats-bar');
        if (bar) { bar.style.display = 'none'; bar.innerHTML = ''; }

        const tabs = getTabs();
        const allRows = getRows();
        const rows = window.VaultCore
            ? window.VaultCore.filterVaultRows(allRows, { catId: _activeTab, query: _query })
            : allRows;

        const counts = { all: allRows.length };
        allRows.forEach(r => { counts[r.catId] = (counts[r.catId] || 0) + 1; });

        let tabsHtml = `<button type="button" class="vl-tab${_activeTab === 'all' ? ' on' : ''}" data-vl-tab="all">All <span class="vl-tab-cnt">${counts.all}</span></button>`;
        tabs.forEach(t => {
            const cnt = counts[t.id] || 0;
            tabsHtml += `<button type="button" class="vl-tab${_activeTab === t.id ? ' on' : ''}" data-vl-tab="${esc(t.id)}">` +
                `<span>${esc(t.name)}</span>` +
                `<span class="vl-tab-cnt">${cnt}</span>` +
                (tabs.length > 1 ? `<span class="vl-tab-x" data-vl-del-tab="${esc(t.id)}" title="Remove tab">×</span>` : '') +
                `</button>`;
        });
        if (_addingTab) {
            tabsHtml += `<input type="text" class="vl-tab-input" id="vl-new-tab-input" placeholder="Tab name...">`;
        } else {
            tabsHtml += `<button type="button" class="vl-tab" id="vl-add-tab-btn" title="New category tab">+</button>`;
        }

        let bodyHtml = '';
        if (!rows.length) {
            bodyHtml = `<div class="vl-empty">No entries yet. Click <b>+ Add row</b> or press <b>Ctrl+V</b> (<code>site | login | pass</code> or <code>login:pass</code>).</div>`;
        } else {
            rows.forEach((r, idx) => {
                const url = window.VaultCore ? window.VaultCore.normalizeUrl(r.service) : null;
                bodyHtml += `<div class="vl-row" data-id="${esc(r.id)}">` +
                    `<div class="vl-td vl-idx">${idx + 1}</div>` +
                    `<div class="vl-td"><div class="vl-svc-wrap">` +
                        `<input type="text" class="vl-inline-input vl-svc-input" data-inline-field="service" value="${esc(r.service)}" placeholder="service or domain.com">` +
                        (url ? `<a class="vl-open-url" href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="Open ${esc(url)}">↗</a>` : '') +
                    `</div></div>` +
                    renderCredCell(r, 'login', 'login') +
                    renderCredCell(r, 'password', 'password') +
                    `<div class="vl-td"><input type="text" class="vl-inline-input" data-inline-field="note" value="${esc(r.note)}" placeholder="note"></div>` +
                    `<div class="vl-td"><button type="button" class="vl-del-btn" data-vl-del-row="${esc(r.id)}" title="Delete row">×</button></div>` +
                    `</div>`;
            });
        }

        if (_rendering) return;
        _rendering = true;
        try {
            area.innerHTML =
                `<div class="vl-root">` +
                    `<div class="vl-top">` +
                        `<div class="vl-tabs">${tabsHtml}</div>` +
                        `<div class="vl-controls">` +
                            `<input type="search" class="vl-search" id="vl-search" placeholder="Search: service, login..." value="${esc(_query)}">` +
                            `<button type="button" class="btn btn--primary btn--sm" id="vl-add-row">+ Add row</button>` +
                        `</div>` +
                    `</div>` +
                    `<div class="vl-table-wrap"><div class="vl-table">` +
                        `<div class="vl-head-row">` +
                            `<div class="vl-th vl-idx">#</div>` +
                            `<div class="vl-th">SERVICE / URL</div>` +
                            `<div class="vl-th">LOGIN</div>` +
                            `<div class="vl-th">PASSWORD</div>` +
                            `<div class="vl-th">NOTE</div>` +
                            `<div class="vl-th"></div>` +
                        `</div>` +
                        `<div id="vl-tbody">${bodyHtml}</div>` +
                    `</div></div>` +
                `</div>`;
        } finally {
            _rendering = false;
        }

        bindVaultEvents(area);
    }

    function bindVaultEvents(area) {
        area.querySelectorAll('[data-vl-tab]').forEach(btn => {
            btn.addEventListener('click', e => {
                if (e.target && e.target.hasAttribute('data-vl-del-tab')) return;
                _activeTab = btn.dataset.vlTab;
                _editing = null;
                renderVault();
            });
        });

        area.querySelectorAll('[data-vl-del-tab]').forEach(x => {
            x.addEventListener('click', e => {
                e.stopPropagation();
                const id = x.dataset.vlDelTab;
                const next = getTabs().filter(t => t.id !== id);
                saveTabs(next);
                if (_activeTab === id) _activeTab = 'all';
                renderVault();
            });
        });

        const addTabBtn = document.getElementById('vl-add-tab-btn');
        if (addTabBtn) {
            addTabBtn.addEventListener('click', () => {
                _addingTab = true;
                renderVault();
                const ti = document.getElementById('vl-new-tab-input');
                if (ti) ti.focus();
            });
        }

        const newTabInput = document.getElementById('vl-new-tab-input');
        if (newTabInput) {
            let tabDone = false;
            const commitTab = (cancel) => {
                if (tabDone) return;
                tabDone = true;
                const name = cancel ? '' : newTabInput.value.trim();
                _addingTab = false;
                if (name) {
                    const tabs = getTabs();
                    const id = window.VaultCore ? window.VaultCore.uid('vt') : ('vt_' + Date.now());
                    tabs.push({ id, name });
                    saveTabs(tabs);
                    _activeTab = id;
                }
                renderVault();
            };
            newTabInput.addEventListener('keydown', e => {
                if (e.key === 'Enter') { e.preventDefault(); commitTab(false); }
                if (e.key === 'Escape') { e.preventDefault(); commitTab(true); }
            });
            newTabInput.addEventListener('blur', () => commitTab(false));
        }

        const searchEl = document.getElementById('vl-search');
        if (searchEl) {
            searchEl.addEventListener('input', e => {
                _query = e.target.value;
                renderVault();
                const ns = document.getElementById('vl-search');
                if (ns) { ns.focus(); ns.setSelectionRange(ns.value.length, ns.value.length); }
            });
        }

        const addRowBtn = document.getElementById('vl-add-row');
        if (addRowBtn) addRowBtn.addEventListener('click', addEmptyRow);

        // Inline service & note inputs
        area.querySelectorAll('[data-inline-field]').forEach(inp => {
            const rowEl = inp.closest('.vl-row');
            const id = rowEl && rowEl.dataset.id;
            const field = inp.dataset.inlineField;
            const saveField = () => {
                if (_rendering || !inp.isConnected) return;
                const rows = getRows();
                const idx = rows.findIndex(r => r.id === id);
                if (idx === -1) return;
                rows[idx] = { ...rows[idx], [field]: inp.value, updatedAt: Date.now() };
                saveRows(rows);
            };
            inp.addEventListener('input', saveField);
            inp.addEventListener('blur', () => {
                if (_rendering || !inp.isConnected) return;
                saveField();
                if (field === 'service') renderVault();
            });
            inp.addEventListener('keydown', e => {
                if (e.key === 'Enter') { e.preventDefault(); inp.blur(); }
            });
        });

        // Single-click copy / double-click or pencil edit for login & password
        area.querySelectorAll('[data-copy-field]').forEach(cell => {
            const rowEl = cell.closest('.vl-row');
            const id = rowEl && rowEl.dataset.id;
            const field = cell.dataset.copyField;
            let clickTimer = null;

            const startEdit = () => {
                _editing = { id, field };
                renderVault();
                const ed = area.querySelector(`.vl-cred-input[data-edit-id="${id}"][data-edit-field="${field}"]`);
                if (ed) { ed.focus(); ed.select(); }
            };

            const editBtn = cell.querySelector('[data-start-edit]');
            if (editBtn) {
                editBtn.addEventListener('click', e => {
                    e.stopPropagation();
                    clearTimeout(clickTimer);
                    startEdit();
                });
            }

            cell.addEventListener('dblclick', e => {
                e.stopPropagation();
                clearTimeout(clickTimer);
                startEdit();
            });

            cell.addEventListener('click', () => {
                const rows = getRows();
                const row = rows.find(r => r.id === id);
                const val = row ? (row[field] || '') : '';
                if (!val) { startEdit(); return; }
                clearTimeout(clickTimer);
                clickTimer = setTimeout(() => {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(val).then(() => showCopiedBadge(cell));
                    } else {
                        showCopiedBadge(cell);
                    }
                }, 170);
            });
        });

        // Active inline editor for login / password
        area.querySelectorAll('.vl-cred-input').forEach(ed => {
            const id = ed.dataset.editId;
            const field = ed.dataset.editField;
            const commit = (cancel) => {
                if (_rendering) return;
                if (!cancel) {
                    const rows = getRows();
                    const idx = rows.findIndex(r => r.id === id);
                    if (idx !== -1) {
                        rows[idx] = { ...rows[idx], [field]: ed.value, updatedAt: Date.now() };
                        saveRows(rows);
                    }
                }
                _editing = null;
                renderVault();
            };
            ed.addEventListener('keydown', e => {
                if (e.key === 'Enter') { e.preventDefault(); commit(false); }
                if (e.key === 'Escape') { e.preventDefault(); commit(true); }
            });
            ed.addEventListener('blur', () => commit(false));
        });

        // Instant delete without confirm
        area.querySelectorAll('[data-vl-del-row]').forEach(btn => {
            btn.addEventListener('click', e => {
                e.stopPropagation();
                const id = btn.dataset.vlDelRow;
                saveRows(getRows().filter(r => r.id !== id));
                renderVault();
            });
        });

        // Smart paste inside any row
        area.querySelectorAll('.vl-row').forEach(rowEl => {
            rowEl.addEventListener('paste', e => {
                const txt = e.clipboardData && e.clipboardData.getData('text/plain');
                if (!txt || !window.VaultCore) return;
                const items = window.VaultCore.parseVaultPaste(txt);
                if (items.length) {
                    e.preventDefault();
                    e.stopPropagation();
                    insertParsedItems(items, rowEl.dataset.id);
                }
            });
        });
    }

    // Global paste on Vault page when focus is outside inputs
    if (!window.__vlPasteBound) {
        window.__vlPasteBound = true;
        document.addEventListener('paste', e => {
            if (typeof STATE === 'undefined' || STATE.currentView !== 'vault') return;
            const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea') return;
            const txt = e.clipboardData && e.clipboardData.getData('text/plain');
            if (!txt || !window.VaultCore) return;
            const items = window.VaultCore.parseVaultPaste(txt);
            if (items.length) {
                e.preventDefault();
                insertParsedItems(items, null);
            }
        });
    }

    window.renderVault = renderVault;
})();
