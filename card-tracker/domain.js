/* ═══════════════════════════════════════════════════════════════════
 * DOMAIN UI — Multi-country Google-address Profile Generator, Names & Cleaner
 * Uses DomainCore (domain-core.js).
 * ═══════════════════════════════════════════════════════════════════ */
(function (root) {
    'use strict';

    let _docCloseBound = false;

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function getSelectedCountry() {
        const DC = root.DomainCore;
        const fallback = DC ? DC.DEFAULT_COUNTRY : 'JP';
        const key = DC ? DC.STORAGE_COUNTRY_KEY : 'ct_domain_country';
        let saved = '';
        try { saved = localStorage.getItem(key) || ''; } catch (e) {}
        const raw = (typeof STATE !== 'undefined' && STATE._domCountry) ? STATE._domCountry : (saved || fallback);
        return DC ? DC.normalizeCountryCode(raw) : 'JP';
    }

    function setSelectedCountry(code) {
        const DC = root.DomainCore;
        const norm = DC ? DC.normalizeCountryCode(code) : 'JP';
        const key = DC ? DC.STORAGE_COUNTRY_KEY : 'ct_domain_country';
        if (typeof STATE !== 'undefined') STATE._domCountry = norm;
        try { localStorage.setItem(key, norm); } catch (e) {}
        return norm;
    }

    function flashCopy(el) {
        if (!el) return;
        el.classList.add('dom-copied');
        setTimeout(() => el.classList.remove('dom-copied'), 600);
    }

    function showToast(msg, type) {
        if (typeof toast === 'function') toast(msg, type);
    }

    function copyText(text, labelForToast) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).catch(() => {});
        }
        if (labelForToast) showToast(labelForToast, 'success');
    }

    function closeCountryPopover() {
        const pop = document.getElementById('dom-country-popover');
        const btn = document.getElementById('dom-country-btn');
        if (pop) pop.classList.add('hidden');
        if (btn) btn.setAttribute('aria-expanded', 'false');
    }

    function renderDomainUI() {
        const area = document.getElementById('content-area');
        const DC = root.DomainCore;
        if (!area || !DC || typeof STATE === 'undefined') return;

        const countryCode = setSelectedCountry(getSelectedCountry());
        const meta = DC.getCountryMeta(countryCode);
        const flag = DC.getFlagEmoji(countryCode);

        if (!STATE._domProfile || STATE._domProfile.countryCode !== countryCode || !STATE._domProfile.fullAddress) {
            STATE._domProfile = DC.generateProfile(countryCode);
        }
        if (!STATE._domNames || STATE._domNamesCountry !== countryCode) {
            STATE._domNames = DC.generateNames(countryCode, 9);
            STATE._domNamesCountry = countryCode;
        }
        if (typeof STATE._domCleanerInput === 'undefined') STATE._domCleanerInput = '';
        if (typeof STATE._domCleanerOutput === 'undefined') STATE._domCleanerOutput = '';

        const p = STATE._domProfile;
        const names = STATE._domNames;

        function row(label, value) {
            const safeVal = esc(value);
            return `<div class="dom-row">
                <span class="dom-label">${esc(label)}</span>
                <span class="dom-value" data-copy="${safeVal}">${safeVal}</span>
            </div>`;
        }

        const quickCodes = (DC.POPULAR_ORDER || ['JP', 'US', 'GB', 'CA', 'DE', 'UZ', 'KG']).slice(0, 8);

        area.innerHTML = `
            <div class="dom-page">
                <!-- COLUMN 1: Profile Generator -->
                <div class="dom-col dom-col-profile">
                    <div class="dom-toolbar">
                        <button type="button" class="dom-btn dom-btn-gen" id="dom-generate">⚡ Generate</button>
                        <div class="dom-country-wrap" id="dom-country-wrap">
                            <button type="button" class="dom-btn dom-btn-pref dom-country-btn" id="dom-country-btn" aria-haspopup="listbox" aria-expanded="false" title="Select country code for random profile generation">
                                <span class="dom-country-flag">${flag}</span>
                                <span class="dom-country-code">${esc(countryCode)}</span>
                                <span class="dom-country-name">${esc(meta.name)}</span>
                                <span class="dom-country-caret">▾</span>
                            </button>
                            <div class="dom-country-popover hidden" id="dom-country-popover" role="dialog" aria-label="Select country">
                                <div class="dom-country-search-wrap">
                                    <input type="text" id="dom-country-search" class="dom-country-search" placeholder="Code or country (US, UZ, KG...)" autocomplete="off">
                                </div>
                                <div class="dom-country-chips" id="dom-country-chips">
                                    ${quickCodes.map(c => `<button type="button" class="dom-country-chip${c === countryCode ? ' active' : ''}" data-pick-country="${esc(c)}">${DC.getFlagEmoji(c)} ${esc(c)}</button>`).join('')}
                                </div>
                                <div class="dom-country-list" id="dom-country-list" role="listbox"></div>
                            </div>
                        </div>
                        <button type="button" class="dom-btn dom-btn-copy" id="dom-copy-all">📋 Copy All</button>
                    </div>
                    <div class="dom-block">
                        ${row('Country', `${p.countryCode} — ${p.countryName}`)}
                        ${row('Business Name', p.bizName)}
                        ${row('Domain', p.domain)}
                        <div class="dom-divider"></div>
                        ${row('Full Address (Google)', p.fullAddress || '')}
                        ${row('Street Address', p.street)}
                        ${row('Street Address Line 2', p.building)}
                        ${row('City', p.city)}
                        ${row(p.regionLabel || 'Region', p.pref)}
                        ${row('Postal Code', p.postal)}
                        ${row(`Phone (+${p.dial})`, p.phone)}
                        <div class="dom-divider"></div>
                        ${row('First Name', p.firstName)}
                        ${row('Last Name', p.lastName)}
                        <div class="dom-divider"></div>
                        ${row('Username', p.username)}
                        ${row('Password', p.password)}
                        ${row('Confirm Password', p.password)}
                    </div>
                </div>

                <!-- COLUMN 2: Names Generator -->
                <div class="dom-col dom-col-names">
                    <div class="dom-names-header">
                        <span class="dom-names-title">Names · ${esc(countryCode)}</span>
                        <button type="button" class="dom-btn dom-btn-regen" id="dom-regen-names">↻ Regen</button>
                    </div>
                    <div class="dom-names-list">
                        ${names.map((n, i) => `<div class="dom-name-row">
                            <span class="dom-name-idx">${i + 1}.</span>
                            <span class="dom-name-part" data-copy="${esc(n.first)}">${esc(n.first)}</span>
                            <span class="dom-name-part" data-copy="${esc(n.last)}">${esc(n.last)}</span>
                        </div>`).join('')}
                    </div>
                </div>

                <!-- COLUMN 3: Workspace Cleaner -->
                <div class="dom-col dom-col-cleaner">
                    <div class="dom-names-header">
                        <span class="dom-names-title">Workspace Cleaner</span>
                        <button type="button" class="dom-btn dom-btn-gen" id="dom-clean-btn">⚡ Clean</button>
                    </div>
                    <textarea id="dom-cleaner-input" class="dom-cleaner-ta" placeholder="Paste Google Workspace output here...">${esc(STATE._domCleanerInput)}</textarea>
                    <div class="dom-cleaner-out-wrap">
                        <div class="dom-cleaner-out" id="dom-cleaner-output">${STATE._domCleanerOutput ? STATE._domCleanerOutput : '<span class="dom-cleaner-ph">login:password lines appear here</span>'}</div>
                        <button type="button" class="dom-btn dom-btn-copy dom-cleaner-copy-btn" id="dom-copy-clean" style="${STATE._domCleanerOutput ? '' : 'display:none'}">📋 Copy</button>
                    </div>
                </div>
            </div>
        `;

        // ── Country Picker ──
        const wrap = document.getElementById('dom-country-wrap');
        const cBtn = document.getElementById('dom-country-btn');
        const popover = document.getElementById('dom-country-popover');
        const searchEl = document.getElementById('dom-country-search');
        const listEl = document.getElementById('dom-country-list');
        const chipsEl = document.getElementById('dom-country-chips');
        let _activeIdx = 0;
        let _visibleCountries = [];

        function selectCountry(nextCode) {
            const norm = setSelectedCountry(nextCode);
            STATE._domProfile = DC.generateProfile(norm);
            STATE._domNames = DC.generateNames(norm, 9);
            STATE._domNamesCountry = norm;
            closeCountryPopover();
            renderDomainUI();
            showToast(`Country: ${DC.getFlagEmoji(norm)} ${norm} (${DC.getCountryMeta(norm).name})`, 'info');
        }

        function renderCountryList(query) {
            _visibleCountries = DC.searchCountries(query);
            if (_activeIdx >= _visibleCountries.length) _activeIdx = 0;
            if (chipsEl) chipsEl.style.display = query && query.trim() ? 'none' : '';

            if (_visibleCountries.length === 0) {
                listEl.innerHTML = '<div class="dom-country-empty">No matching country</div>';
                return;
            }
            listEl.innerHTML = _visibleCountries.map((c, idx) => {
                const isSelected = c.code === countryCode;
                const isHi = idx === _activeIdx;
                return `<button type="button" class="dom-country-opt${isSelected ? ' selected' : ''}${isHi ? ' focused' : ''}" data-pick-country="${esc(c.code)}" role="option" aria-selected="${isSelected ? 'true' : 'false'}">
                    <span class="dom-opt-flag">${c.flag}</span>
                    <span class="dom-opt-code">${esc(c.code)}</span>
                    <span class="dom-opt-name">${esc(c.name)}</span>
                    <span class="dom-opt-meta">+${esc(c.dial)} · ${c.addressCount}</span>
                </button>`;
            }).join('');
        }

        cBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isHidden = popover.classList.contains('hidden');
            if (isHidden) {
                popover.classList.remove('hidden');
                cBtn.setAttribute('aria-expanded', 'true');
                _activeIdx = 0;
                searchEl.value = '';
                renderCountryList('');
                setTimeout(() => searchEl.focus(), 0);
            } else {
                closeCountryPopover();
            }
        });

        popover.addEventListener('click', (e) => {
            e.stopPropagation();
            const opt = e.target.closest('[data-pick-country]');
            if (opt) selectCountry(opt.dataset.pickCountry);
        });

        searchEl.addEventListener('input', () => {
            _activeIdx = 0;
            renderCountryList(searchEl.value);
        });

        searchEl.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (_visibleCountries.length > 0) {
                    _activeIdx = (_activeIdx + 1) % _visibleCountries.length;
                    renderCountryList(searchEl.value);
                    listEl.querySelector('.dom-country-opt.focused')?.scrollIntoView({ block: 'nearest' });
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (_visibleCountries.length > 0) {
                    _activeIdx = (_activeIdx - 1 + _visibleCountries.length) % _visibleCountries.length;
                    renderCountryList(searchEl.value);
                    listEl.querySelector('.dom-country-opt.focused')?.scrollIntoView({ block: 'nearest' });
                }
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const target = _visibleCountries[_activeIdx] || _visibleCountries[0];
                if (target) selectCountry(target.code);
            } else if (e.key === 'Escape') {
                e.preventDefault();
                closeCountryPopover();
                cBtn.focus();
            }
        });

        if (!_docCloseBound) {
            _docCloseBound = true;
            document.addEventListener('click', (e) => {
                const curWrap = document.getElementById('dom-country-wrap');
                if (curWrap && !curWrap.contains(e.target)) closeCountryPopover();
            });
        }

        // ── Copy Profile Values ──
        area.querySelectorAll('.dom-value').forEach(el => {
            el.addEventListener('click', () => {
                const val = el.dataset.copy;
                copyText(val, 'Copied: ' + (val.length > 40 ? val.slice(0, 40) + '…' : val));
                flashCopy(el);
            });
        });

        // ── Copy Individual Name Parts ──
        area.querySelectorAll('.dom-name-part').forEach(el => {
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                copyText(el.dataset.copy, 'Copied: ' + el.dataset.copy);
                flashCopy(el);
            });
        });

        // ── Generate ──
        document.getElementById('dom-generate').onclick = () => {
            STATE._domProfile = DC.generateProfile(countryCode);
            STATE._domNames = DC.generateNames(countryCode, 9);
            STATE._domNamesCountry = countryCode;
            renderDomainUI();
        };

        // ── Regenerate Names ──
        document.getElementById('dom-regen-names').onclick = () => {
            STATE._domNames = DC.generateNames(countryCode, 9);
            STATE._domNamesCountry = countryCode;
            renderDomainUI();
        };

        // ── Copy All ──
        document.getElementById('dom-copy-all').onclick = () => {
            copyText(DC.formatProfileCopyText(p), 'All fields copied');
        };

        // ── Cleaner: persist input ──
        const cleanerInput = document.getElementById('dom-cleaner-input');
        cleanerInput.addEventListener('input', () => {
            STATE._domCleanerInput = cleanerInput.value;
        });

        function bindCleanerLineClicks() {
            const outEl = document.getElementById('dom-cleaner-output');
            if (!outEl) return;
            outEl.querySelectorAll('.dom-clean-line').forEach(el => {
                el.addEventListener('click', () => {
                    copyText(el.dataset.copy, 'Copied account');
                    flashCopy(el);
                });
            });
        }

        // ── Cleaner: parse Google Workspace output ──
        document.getElementById('dom-clean-btn').onclick = () => {
            const raw = cleanerInput.value.trim();
            if (!raw) { showToast('Paste Workspace text first', 'info'); return; }

            const lines = raw.split('\n').map(l => l.trim());
            const accounts = [];
            let i = 0;
            while (i < lines.length) {
                const line = lines[i];
                if (/^username$/i.test(line)) {
                    const login = (lines[i + 1] || '').trim();
                    let passLine = '';
                    for (let j = i + 2; j < Math.min(i + 5, lines.length); j++) {
                        if (/^password$/i.test(lines[j])) {
                            passLine = (lines[j + 1] || '').trim();
                            i = j + 2;
                            break;
                        }
                    }
                    if (login && passLine) accounts.push({ login, password: passLine });
                    else i++;
                } else {
                    i++;
                }
            }

            if (accounts.length === 0) {
                showToast('No accounts found', 'error');
                return;
            }

            const outHtml = accounts.map((a, idx) => {
                const safeCopy = esc(`${a.login}\n${a.password}`);
                return `<div class="dom-clean-line" data-copy="${safeCopy}"><span class="dom-clean-idx">${idx + 1}.</span><span class="dom-clean-login">${esc(a.login)}</span><br><span class="dom-clean-idx"></span><span class="dom-clean-pass">${esc(a.password)}</span></div>`;
            }).join('');

            const outEl = document.getElementById('dom-cleaner-output');
            outEl.innerHTML = outHtml;

            STATE._domCleanerParsed = accounts.map((a, idx) => `${idx + 1}. ${a.login}\n   ${a.password}`).join('\n');
            STATE._domCleanerOutput = outHtml;

            document.getElementById('dom-copy-clean').style.display = '';
            bindCleanerLineClicks();
            showToast(`${accounts.length} accounts parsed`, 'success');
        };

        document.getElementById('dom-copy-clean').onclick = () => {
            if (STATE._domCleanerParsed) {
                copyText(STATE._domCleanerParsed, 'All accounts copied');
            }
        };

        bindCleanerLineClicks();
    }

    root.DomainUI = {
        render: renderDomainUI,
        getSelectedCountry,
        setSelectedCountry,
    };
})(typeof window !== 'undefined' ? window : globalThis);
