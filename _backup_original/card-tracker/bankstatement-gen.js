// BANK STATEMENT GENERATOR v4 — Universal Multilingual & Multicurrency (Global)
// deploy:2026-11-25

var _BS = {
    country: 'japan',
    bank: 'mufg',
    holderName: 'SAYO YAMATANI',
    cardNumber: '3540 **** **** 1016',
    accountNumber: '',
    routingNumber: '',
    iban: '',
    bic: '',
    address1: '2-15-4 Karasuma',
    address2: 'Nakagyo-ku',
    city: 'Kyoto',
    state: 'Kyoto',
    zip: '604-8152',
    dateFrom: '',
    dateTo: '',
    logoImage: null,
    generated: false,
    transactions: [],
    openingBalance: 0,
    closingBalance: 0,
    totalCredits: 0,
    totalDebits: 0,
    accountType: '普通預金 / Savings',
    dateOpened: '',
    // v4 Multicurrency, i18n & Layout options
    accountCurrency: 'JPY',
    termMode: 'bilingual',        // 'bilingual' | 'local' | 'english'
    dateFormat: 'YYYY/MM/DD',     // 'DD.MM.YYYY' | 'MM/DD/YYYY' | 'YYYY/MM/DD' | 'DD MMM YYYY' | 'MMM DD, YYYY'
    layoutStyle: 'classic',       // 'classic' | 'neobank'
    brandColor: '#cc0000',
    scenario: 'everyday',         // 'everyday' | 'travel' | 'business' | 'subscriptions' | 'mixed'
    travelerMode: false,
    fxMarkupPercent: 1.5,
    fxSettlementMode: 'markup',   // 'direct' | 'markup' | 'subaccount'
    truncationLength: 0,          // 0 = full, 22, 28, 35
    pdfPageSize: 'a4',            // 'a4' | 'letter'
    // New v4.2 features: Sorting, Dual-Currency Equivalent & Custom Bank
    sortOrder: 'desc',            // 'desc' (Today/newest first, сверху вниз) | 'asc' (Oldest first, снизу вверх)
    showEquivalent: false,        // boolean
    equivalentCurrency: '',       // auto defaults to country national currency (e.g. JPY when in Japan)
    customBankName: '',
    customBankSub: '',
    customBankAddr: '',
    customBankPhone: '',
    customBankWeb: '',
    customTxType: 'debit',        // 'debit' (Minus / Expense) | 'credit' (Plus / Deposit)
    customTransactions: []        // Array of custom transactions { id, date, desc, type, amount }
};

// Legacy compatibility shim for _BS_BANKS
var _BS_BANKS = {
    japan: (_BS_CORE && _BS_CORE.REGIONS.japan.banks) || {
        mufg: { name: '三菱UFJ銀行 / MUFG Bank, Ltd.', short: 'MUFG Bank', sub: 'MUFG Bank, Ltd.', addr: '2-7-1 Marunouchi, Chiyoda-ku, Tokyo', phone: '0120-860-777', web: 'bk.mufg.jp', color: '#cc0000', currency: '¥', bsbLabel: '支店番号 / Branch Code' },
        smbc: { name: '三井住友銀行 / SMBC', short: 'SMBC', sub: 'Sumitomo Mitsui Banking Corp.', addr: '1-1-2 Marunouchi, Chiyoda-ku, Tokyo', phone: '0120-28-6079', web: 'smbc.co.jp', color: '#00a650', currency: '¥', bsbLabel: '支店番号 / Branch Code' },
        mizuho: { name: 'みずほ銀行 / Mizuho Bank', short: 'Mizuho', sub: 'Mizuho Bank, Ltd.', addr: '1-5-5 Otemachi, Chiyoda-ku, Tokyo', phone: '0120-3242-86', web: 'mizuhobank.co.jp', color: '#1e3c72', currency: '¥', bsbLabel: '支店番号 / Branch Code' },
        rakuten: { name: '楽天銀行 / Rakuten Bank', short: 'Rakuten Bank', sub: 'Rakuten Bank, Ltd.', addr: 'Shinagawa Seaside Rakuten Tower, Tokyo', phone: '0120-691-036', web: 'rakuten-bank.co.jp', color: '#bf0000', currency: '¥', bsbLabel: '支店番号 / Branch Code' },
        jcb: { name: 'JCBクレジット / JCB Credit', short: 'JCB Credit', sub: 'JCB Co., Ltd.', addr: '5-1-22 Minami-Aoyama, Minato-ku, Tokyo', phone: '0120-015-870', web: 'jcb.co.jp', color: '#00308F', currency: '¥', bsbLabel: '支店番号 / Branch Code' }
    }
};

// Legacy compatibility shim for _BS_TX
var _BS_TX = {
    japan: {
        grocery: ['AEON イオン', 'SEVEN ELEVEN セブンイレブン', 'FAMILY MART ファミマ', 'LAWSON ローソン', 'LIFE ライフ', 'SEIYU 西友'],
        gas: ['ENEOS エネオス', 'IDEMITSU 出光', 'COSMO OIL コスモ'],
        restaurant: ['MCDONALDS マクドナルド', 'STARBUCKS スターバックス', 'SUKIYA すき家', 'YOSHINOYA 吉野家', 'GUSTO ガスト', 'SAIZERIYA サイゼリヤ'],
        utility: ['TOKYO ELEC 東京電力', 'TOKYO GAS 東京ガス', 'NTT DOCOMO ドコモ', 'SOFTBANK ソフトバンク', 'AU/KDDI', 'NHK 受信料'],
        sub: ['NETFLIX', 'SPOTIFY', 'AMAZON PRIME', 'APPLE', 'YOUTUBE PREMIUM'],
        shop: ['AMAZON.CO.JP アマゾン', 'RAKUTEN 楽天', 'YODOBASHI ヨドバシ', 'BIC CAMERA ビックカメラ', 'UNIQLO ユニクロ', 'MUJI 無印良品', 'NITORI ニトリ'],
        transfer: ['BANK TRANSFER 振込', 'ATM DEPOSIT ATM入金', 'ATM WITHDRAWAL ATM出金', 'DIRECT DEBIT 口座振替', 'SALARY 給与振込'],
        medical: ['MATSUMOTO KIYOSHI マツキヨ', 'TSURUHA ツルハ', 'SUGI PHARMACY スギ薬局'],
        income: ['SALARY DEPOSIT 給与', 'BONUS 賞与', 'INTEREST 利息', 'TRANSFER CREDIT 振込入金']
    }
};

// Helper: current region object
function _bsRegion() {
    var core = typeof _BS_CORE !== 'undefined' ? _BS_CORE : null;
    if (core && core.getRegion) return core.getRegion(_BS.country);
    if (core && core.REGIONS && core.REGIONS[_BS.country]) return core.REGIONS[_BS.country];
    return (core && core.REGIONS && core.REGIONS.japan) || { id: 'japan', lang: 'ja', defaultCurrency: 'JPY', banks: _BS_BANKS.japan };
}

// Helper: current bank object (including custom bank)
function _bsB() {
    var reg = _bsRegion();
    if (_BS.bank === 'custom') {
        var name = _BS.customBankName || 'Custom Commercial Bank';
        return {
            name: name,
            short: name,
            sub: _BS.customBankSub || 'Official Banking Institution',
            addr: _BS.customBankAddr || 'Financial District Headquarters',
            phone: _BS.customBankPhone || '+1 800 555 0199',
            web: _BS.customBankWeb || 'bank.com',
            color: _BS.brandColor || '#1e3c72',
            currency: _BS.accountCurrency,
            bsbLabel: (reg.idLabels && reg.idLabels.primary && (reg.idLabels.primary[_BS.termMode] || reg.idLabels.primary.en)) || 'Branch / Routing'
        };
    }
    if (reg.banks && reg.banks[_BS.bank]) return reg.banks[_BS.bank];
    var first = Object.keys(reg.banks || {})[0];
    return reg.banks ? reg.banks[first] : _BS_BANKS.japan.mufg;
}

// Helper: dual-currency equivalent info
function _bsGetEquivInfo() {
    var reg = _bsRegion();
    var targetCur = _BS.equivalentCurrency || reg.defaultCurrency || 'USD';
    var baseCur = _BS.accountCurrency || 'USD';
    var active = Boolean(_BS.showEquivalent && targetCur && baseCur !== targetCur && typeof _BS_CORE !== 'undefined');
    var rate = 1;
    if (active) {
        var fx = _BS_CORE.convertFX(baseCur, targetCur, 1, 0);
        rate = (fx && fx.rate) ? fx.rate : 1;
    }
    return {
        active: active,
        baseCurrency: baseCur,
        targetCurrency: targetCur,
        rate: rate
    };
}

// Helper: format money using core
function _bsF(amt, curCode, opts) {
    if (typeof _BS_CORE !== 'undefined') {
        var cur = curCode || _BS.accountCurrency || 'USD';
        var reg = _bsRegion();
        var numFmt = (reg && reg.numberFormat) || {};
        var mergedOpts = Object.assign({}, numFmt, opts || {});
        return _BS_CORE.formatMoney(amt, cur, mergedOpts);
    }
    return (_BS.accountCurrency === 'JPY' ? '¥' : '$') + Math.round(Math.abs(amt)).toLocaleString();
}

// Helper: format date
function _bsD(d, pattern) {
    var pat = pattern || _BS.dateFormat || 'DD MMM YYYY';
    if (typeof _BS_CORE !== 'undefined') {
        return _BS_CORE.formatDate(d, pat);
    }
    var mm = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var dt = d instanceof Date ? d : new Date(d);
    return dt.getDate().toString().padStart(2, '0') + ' ' + mm[dt.getMonth()] + ' ' + dt.getFullYear();
}

// Helper: resolve i18n term
function _bsTerm(key) {
    if (typeof _BS_CORE !== 'undefined') {
        var reg = _bsRegion();
        return _BS_CORE.resolveTerm(key, reg.lang, _BS.termMode);
    }
    return key;
}

function _bsR(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function _bsE(s) { return s ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') : ''; }

// Generate Transactions using core engine
function _bsGen() {
    var reg = _bsRegion();
    var cur = _BS.accountCurrency || reg.defaultCurrency || 'USD';

    if (typeof _BS_CORE !== 'undefined') {
        var cfg = {
            country: _BS.country,
            accountCurrency: cur,
            cardNumber: _BS.cardNumber,
            dateFrom: _BS.dateFrom,
            dateTo: _BS.dateTo,
            openingBalance: Number(_BS.openingBalance) || 0,
            scenario: _BS.scenario,
            travelerMode: _BS.travelerMode,
            fxMarkupPercent: Number(_BS.fxMarkupPercent) || 1.5,
            fxSettlementMode: _BS.fxSettlementMode,
            truncationLength: Number(_BS.truncationLength) || 0,
            sortOrder: _BS.sortOrder || 'desc',
            customTransactions: _BS.customTransactions || []
        };
        var res = _BS_CORE.generateStatementTransactions(cfg);
        _BS.openingBalance = res.openingBalance;
        _BS.closingBalance = res.closingBalance;
        _BS.totalCredits = res.totalCredits;
        _BS.totalDebits = res.totalDebits;
        _BS.transactions = res.transactions;
        _BS.generated = true;
        return;
    }

    // Fallback legacy generator
    var from = new Date(_BS.dateFrom), to = new Date(_BS.dateTo);
    if (isNaN(from.getTime()) || isNaN(to.getTime())) { to = new Date(); from = new Date(); from.setDate(from.getDate() - 30); }
    var days = Math.ceil((to - from) / (1000 * 60 * 60 * 24));
    if (days < 1) days = 30; if (days > 60) days = 60;
    var txns = [], bal = _bsR(150000, 2000000);
    _BS.openingBalance = bal;
    var card4 = _BS.cardNumber.replace(/\s/g, '').slice(-4);
    for (var day = 0; day < days; day++) {
        var d = new Date(from); d.setDate(from.getDate() + day); if (d > to) break;
        txns.push({ date: new Date(d), desc: 'MERCHANT PAYMENT', card: card4, amount: _bsR(500, 5000), type: 'debit', fx: null });
    }
    var run = _BS.openingBalance;
    txns.forEach(function (tx) { if (tx.type === 'credit') run += tx.amount; else run -= tx.amount; tx.balance = run; });
    _BS.closingBalance = run; _BS.transactions = txns; _BS.generated = true;
}

// Vector Bank Logo Renderer
function _bsRenderBankLogo(bank) {
    if (_BS.logoImage) {
        return '<img src="' + _BS.logoImage + '" style="max-height:42px;max-width:180px;object-fit:contain" alt="Bank Logo">';
    }
    var color = _BS.brandColor || bank.color || '#1e3c72';
    var shortName = _bsE(bank.short || 'BANK');

    return '<div style="display:inline-flex;align-items:center;gap:8px">' +
        '<div style="width:36px;height:36px;background:' + color + ';border-radius:4px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:16px;box-shadow:0 2px 5px rgba(0,0,0,.15)">' +
        shortName.charAt(0) +
        '</div>' +
        '<div>' +
        '<div style="font-size:17px;font-weight:800;color:' + color + ';letter-spacing:-.3px;line-height:1.1">' + shortName + '</div>' +
        '<div style="font-size:8px;font-weight:600;letter-spacing:.8px;text-transform:uppercase;color:#888">' + _bsE(bank.sub || 'Official Bank Statement') + '</div>' +
        '</div></div>';
}

// Helper: build regional account labels and values
function _bsGetAccountDetailsRows(bank, reg) {
    var primaryLabel = (reg.idLabels && reg.idLabels.primary) ? (reg.idLabels.primary[_BS.termMode] || reg.idLabels.primary.en) : bank.bsbLabel;
    var secondaryLabel = (reg.idLabels && reg.idLabels.secondary) ? (reg.idLabels.secondary[_BS.termMode] || reg.idLabels.secondary.en) : 'Account No.';
    var acTypeLabel = _bsTerm('accountType');
    var dateOpenedLabel = _bsTerm('dateOpened');

    var rows = [
        { label: _bsTerm('accountName'), val: _BS.holderName }
    ];

    if (_BS.cardNumber) {
        rows.push({ label: 'Card Number', val: _BS.cardNumber });
    }

    rows.push({ label: primaryLabel, val: _BS.routingNumber });

    if (_BS.accountNumber) {
        rows.push({ label: secondaryLabel, val: _BS.accountNumber });
    }
    if (_BS.iban && (_BS.country === 'uk' || _BS.country === 'eu' || _BS.country === 'international')) {
        rows.push({ label: 'IBAN', val: _BS.iban });
    }
    if (_BS.bic && (_BS.country === 'eu' || _BS.country === 'international')) {
        rows.push({ label: 'BIC / SWIFT', val: _BS.bic });
    }

    rows.push({ label: acTypeLabel, val: _BS.accountType });
    rows.push({ label: dateOpenedLabel, val: _BS.dateOpened });

    return rows;
}

// ──────────────────────────────────────────
// PREVIEW RENDERERS (Classic & Neobank)
// ──────────────────────────────────────────
function _bsPreviewClassic() {
    var bank = _bsB(), reg = _bsRegion();
    var color = _BS.brandColor || bank.color || '#cc0000';
    var S = 'style';
    var dateStr = _bsD(new Date());
    var fromD = new Date(_BS.dateFrom), toD = new Date(_BS.dateTo);
    var logo = _bsRenderBankLogo(bank);
    var equiv = _bsGetEquivInfo();

    var rows = '', idx = 0;
    _BS.transactions.forEach(function (tx) {
        var isCr = tx.type === 'credit';
        var amtS = isCr ? _bsF(tx.amount, _BS.accountCurrency, { withPlus: true }) : '-' + _bsF(tx.amount, _BS.accountCurrency);
        var amtColor = isCr ? 'color:#16a34a;' : 'color:#222;';
        var bg = idx % 2 ? 'background:#fafafa;' : '';
        var det = _bsE(tx.desc);
        if (tx.card) det += ' <span ' + S + '="color:#888;font-size:9px">(xx' + tx.card + ')</span>';

        // FX Details line
        if (tx.fx) {
            var origFmt = _bsF(tx.fx.origAmount, tx.fx.origCurrency);
            det += '<div class="bs-fx-pill" ' + S + '="display:block;margin-top:2px;font-size:8px;color:#b45309;background:#fef3c7;padding:1px 5px;border-radius:2px;width:fit-content">' +
                'FX: ' + origFmt + ' · ' + _bsE(tx.fx.settlementText) + '</div>';
        }

        var equivAmtHTML = '';
        var equivBalHTML = '';
        if (equiv.active) {
            equivAmtHTML = '<div style="font-size:8px;color:#64748b;font-weight:400;margin-top:1px">≈ ' + (isCr ? '+' : '-') + _bsF(tx.amount * equiv.rate, equiv.targetCurrency) + '</div>';
            equivBalHTML = '<div style="font-size:8px;color:#64748b;font-weight:400;margin-top:1px">≈ ' + _bsF(tx.balance * equiv.rate, equiv.targetCurrency) + '</div>';
        }

        rows += '<tr ' + S + '="' + bg + '">' +
            '<td ' + S + '="padding:5px 10px;border-bottom:1px solid #eee;font-size:10px;white-space:nowrap;vertical-align:middle;color:#555">' + _bsD(tx.date) + '</td>' +
            '<td ' + S + '="padding:5px 10px;border-bottom:1px solid #eee;font-size:10px;vertical-align:middle">' + det + '</td>' +
            '<td ' + S + '="padding:5px 10px;border-bottom:1px solid #eee;font-size:10px;text-align:right;white-space:nowrap;vertical-align:middle;' + amtColor + '">' + amtS + equivAmtHTML + '</td>' +
            '<td ' + S + '="padding:5px 10px;border-bottom:1px solid #eee;font-size:10px;text-align:right;white-space:nowrap;vertical-align:middle;font-weight:600">' + _bsF(tx.balance, _BS.accountCurrency) + equivBalHTML + '</td>' +
            '</tr>';
        idx++;
    });

    var addrLine = (_BS.zip ? _bsE(_BS.zip) + ' ' : '') + _bsE(_BS.address1) + (_BS.address2 ? ' ' + _bsE(_BS.address2) : '') + ', ' + _bsE(_BS.city) + (_BS.state ? ', ' + _bsE(_BS.state) : '');
    var acctRows = _bsGetAccountDetailsRows(bank, reg);
    var acctRowsHTML = '';
    acctRows.forEach(function (r) {
        acctRowsHTML += '<tr><td ' + S + '="font-size:9px;font-weight:600;padding:2px 12px 2px 0;color:#555;white-space:nowrap">' + _bsE(r.label) + '</td><td ' + S + '="font-size:9px;padding:2px 0;font-weight:500">' + _bsE(r.val) + '</td></tr>';
    });

    var P = '<div class="bs2-wrap"><div id="bs-page" ' + S + '="width:794px;min-height:1123px;background:#fff;padding:0;font-family:\'Hiragino Kaku Gothic Pro\',\'Meiryo\',Helvetica,Arial,sans-serif;color:#222;box-shadow:0 4px 24px rgba(0,0,0,.35);box-sizing:border-box;margin:0 auto;flex-shrink:0">';
    P += '<div ' + S + '="height:4px;background:' + color + '"></div>';
    P += '<div ' + S + '="padding:22px 36px 14px;display:flex;justify-content:space-between;align-items:flex-start">';
    P += '<div>' + logo + '<div ' + S + '="font-size:8px;color:#888;margin-top:5px;line-height:1.4">' + _bsE(bank.name) + (bank.sub ? '<br><span style="color:#64748b">' + _bsE(bank.sub) + '</span>' : '') + '<br>' + _bsE(bank.addr) + '<br>Tel: ' + _bsE(bank.phone) + '</div></div>';
    P += '<div ' + S + '="text-align:right;border:1px solid #ddd;padding:8px 14px;border-radius:3px;min-width:180px;background:#fafafa"><div ' + S + '="font-size:8px;color:#888;letter-spacing:.8px;margin-bottom:2px">' + _bsTerm('accountNo') + '</div><div ' + S + '="font-size:13px;font-weight:700;letter-spacing:1px;margin-bottom:4px">' + _bsE(_BS.routingNumber) + ' ' + _bsE(_BS.accountNumber) + '</div><div ' + S + '="font-size:8px;color:#888;letter-spacing:.8px">' + _bsTerm('page') + ' · ' + _bsE(_BS.accountCurrency) + '</div></div></div>';
    P += '<div ' + S + '="height:1px;background:#e5e7eb;margin:0 36px"></div>';
    P += '<div ' + S + '="padding:14px 36px 10px;display:flex;gap:24px">';
    P += '<div ' + S + '="flex:1"><div ' + S + '="font-size:12px;font-weight:700;margin-bottom:3px">' + _bsE(_BS.holderName) + '</div><div ' + S + '="font-size:10px;color:#444;line-height:1.5">' + addrLine + '</div><div ' + S + '="font-size:9px;color:#888;margin-top:6px">' + _bsTerm('issueDate') + ': ' + dateStr + '</div></div>';
    P += '<div ' + S + '="min-width:270px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:4px;padding:10px 14px"><table ' + S + '="border-collapse:collapse;width:100%">' + acctRowsHTML + '</table></div></div>';
    P += '<div ' + S + '="padding:0 36px 8px;font-size:9px;color:#64748b;display:flex;justify-content:space-between;align-items:center"><span>' + _bsTerm('statementPeriod') + ': ' + _bsD(fromD) + ' — ' + _bsD(toD) + '</span><span style="font-size:8px;color:#94a3b8">' + (_BS.sortOrder === 'desc' ? '⬇️ Newest First' : '⬆️ Oldest First') + '</span></div>';

    // FX Reference Banner if Dual-Currency Equivalent is active
    if (equiv.active) {
        P += '<div ' + S + '="margin:0 36px 8px;padding:5px 12px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:4px;font-size:8px;color:#334155;display:flex;align-items:center;justify-content:space-between">' +
            '<span>💱 <strong>Conversion Reference:</strong> 1 ' + _bsE(equiv.baseCurrency) + ' = ' + equiv.rate + ' ' + _bsE(equiv.targetCurrency) + ' (National Currency Equivalent)</span>' +
            '<span style="font-weight:600;color:#0284c7">Dual-Currency Display</span>' +
            '</div>';
    }

    var opEq = equiv.active ? '<div style="font-size:8px;font-weight:500;color:#64748b;margin-top:2px">≈ ' + _bsF(_BS.openingBalance * equiv.rate, equiv.targetCurrency) + '</div>' : '';
    var crEq = equiv.active ? '<div style="font-size:8px;font-weight:500;color:#166534;margin-top:2px">≈ +' + _bsF(_BS.totalCredits * equiv.rate, equiv.targetCurrency) + '</div>' : '';
    var dbEq = equiv.active ? '<div style="font-size:8px;font-weight:500;color:#991b1b;margin-top:2px">≈ -' + _bsF(_BS.totalDebits * equiv.rate, equiv.targetCurrency) + '</div>' : '';
    var clEq = equiv.active ? '<div style="font-size:8px;font-weight:500;color:rgba(255,255,255,.8);margin-top:2px">≈ ' + _bsF(_BS.closingBalance * equiv.rate, equiv.targetCurrency) + '</div>' : '';

    // 4 Summary Metric Cards
    P += '<div ' + S + '="display:flex;margin:0 36px 8px;border-radius:4px;overflow:hidden;border:1px solid #e2e8f0">';
    P += '<div ' + S + '="flex:1;background:#f8fafc;padding:8px 10px;text-align:center;border-right:1px solid #e2e8f0"><div ' + S + '="font-size:8px;text-transform:uppercase;letter-spacing:.6px;color:#64748b;margin-bottom:2px">' + _bsTerm('openingBalance') + '</div><div ' + S + '="font-size:12px;font-weight:700">' + _bsF(_BS.openingBalance, _BS.accountCurrency) + '</div>' + opEq + '</div>';
    P += '<div ' + S + '="flex:1;background:#f0fdf4;padding:8px 10px;text-align:center;border-right:1px solid #e2e8f0"><div ' + S + '="font-size:8px;text-transform:uppercase;letter-spacing:.6px;color:#166534;margin-bottom:2px">' + _bsTerm('credits') + '</div><div ' + S + '="font-size:12px;font-weight:700;color:#16a34a">' + _bsF(_BS.totalCredits, _BS.accountCurrency, { withPlus: true }) + '</div>' + crEq + '</div>';
    P += '<div ' + S + '="flex:1;background:#fef2f2;padding:8px 10px;text-align:center;border-right:1px solid #e2e8f0"><div ' + S + '="font-size:8px;text-transform:uppercase;letter-spacing:.6px;color:#991b1b;margin-bottom:2px">' + _bsTerm('debits') + '</div><div ' + S + '="font-size:12px;font-weight:700;color:#dc2626">-' + _bsF(_BS.totalDebits, _BS.accountCurrency) + '</div>' + dbEq + '</div>';
    P += '<div ' + S + '="flex:1;background:' + color + ';padding:8px 10px;text-align:center"><div ' + S + '="font-size:8px;text-transform:uppercase;letter-spacing:.6px;color:rgba(255,255,255,.8);margin-bottom:2px">' + _bsTerm('closingBalance') + '</div><div ' + S + '="font-size:12px;font-weight:700;color:#fff">' + _bsF(_BS.closingBalance, _BS.accountCurrency) + '</div>' + clEq + '</div></div>';

    // Transactions Table
    P += '<div ' + S + '="padding:0 36px"><table ' + S + '="width:100%;border-collapse:collapse"><thead><tr>' +
        '<th ' + S + '="background:' + color + ';color:#fff;font-weight:600;font-size:9px;padding:6px 10px;text-align:left">' + _bsTerm('date') + '</th>' +
        '<th ' + S + '="background:' + color + ';color:#fff;font-weight:600;font-size:9px;padding:6px 10px;text-align:left">' + _bsTerm('details') + '</th>' +
        '<th ' + S + '="background:' + color + ';color:#fff;font-weight:600;font-size:9px;padding:6px 10px;text-align:right">' + _bsTerm('amount') + '</th>' +
        '<th ' + S + '="background:' + color + ';color:#fff;font-weight:600;font-size:9px;padding:6px 10px;text-align:right">' + _bsTerm('balance') + '</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>';

    // Footer
    P += '<div ' + S + '="margin:18px 36px 0;padding:12px 0 20px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:flex-end">' +
        '<div ' + S + '="font-size:8px;color:#94a3b8;line-height:1.4">' + _bsTerm('issueDate') + ': ' + dateStr + '<br>' + _bsTerm('disclaimer') + '<br>' + _bsE(bank.name) + ' — ' + _bsE(bank.web) + '</div>' +
        '<div ' + S + '="font-size:8px;color:#cbd5e1;text-align:right">' + _bsE(bank.short) + ' Statement · ' + _bsE(_BS.accountCurrency) + '</div>' +
        '</div>';
    P += '</div></div>';
    return P;
}

function _bsPreviewNeobank() {
    var bank = _bsB(), reg = _bsRegion();
    var color = _BS.brandColor || bank.color || '#0075eb';
    var S = 'style';
    var dateStr = _bsD(new Date());
    var fromD = new Date(_BS.dateFrom), toD = new Date(_BS.dateTo);
    var logo = _bsRenderBankLogo(bank);
    var equiv = _bsGetEquivInfo();

    var rows = '', idx = 0;
    _BS.transactions.forEach(function (tx) {
        var isCr = tx.type === 'credit';
        var amtS = isCr ? _bsF(tx.amount, _BS.accountCurrency, { withPlus: true }) : '-' + _bsF(tx.amount, _BS.accountCurrency);
        var amtColor = isCr ? 'color:#059669;' : 'color:#111827;';

        var icon = '💳';
        if (tx.type === 'credit' || tx.category === 'income') icon = '💰';
        else if (tx.category === 'interest') icon = '📈';
        else if (tx.category === 'airline' || tx.category === 'hotel') icon = '✈️';
        else if (tx.category === 'sub') icon = '🔄';
        else if (tx.category === 'cloud' || tx.category === 'ai') icon = '💻';
        else if (tx.category === 'restaurant' || tx.category === 'coffee') icon = '☕';

        var fxLine = '';
        if (tx.fx) {
            fxLine = '<div style="font-size:8px;color:#b45309;margin-top:2px">' +
                'FX: ' + _bsF(tx.fx.origAmount, tx.fx.origCurrency) + ' · ' + _bsE(tx.fx.settlementText) + '</div>';
        }

        var equivAmtHTML = '';
        var equivBalHTML = '';
        if (equiv.active) {
            equivAmtHTML = '<div style="font-size:8px;color:#6b7280;font-weight:400;margin-top:1px">≈ ' + (isCr ? '+' : '-') + _bsF(tx.amount * equiv.rate, equiv.targetCurrency) + '</div>';
            equivBalHTML = '<div style="font-size:8px;color:#6b7280;font-weight:400;margin-top:1px">≈ ' + _bsF(tx.balance * equiv.rate, equiv.targetCurrency) + '</div>';
        }

        rows += '<tr class="bs-neo-tx-row" ' + S + '="border-bottom:1px solid #f3f4f6;transition:background .1s">' +
            '<td ' + S + '="padding:8px 12px;font-size:10px;color:#6b7280;white-space:nowrap;vertical-align:middle">' + _bsD(tx.date) + '</td>' +
            '<td ' + S + '="padding:8px 12px;vertical-align:middle">' +
            '<div ' + S + '="display:flex;align-items:center;gap:8px">' +
            '<span ' + S + '="font-size:14px">' + icon + '</span>' +
            '<div><div ' + S + '="font-size:10px;font-weight:600;color:#1f2937">' + _bsE(tx.desc) + '</div>' + fxLine + '</div>' +
            '</div></td>' +
            '<td ' + S + '="padding:8px 12px;text-align:right;white-space:nowrap;font-size:11px;vertical-align:middle;' + amtColor + '">' + amtS + equivAmtHTML + '</td>' +
            '<td ' + S + '="padding:8px 12px;text-align:right;white-space:nowrap;font-size:10px;color:#4b5563;font-weight:500;vertical-align:middle"><span ' + S + '="background:#f3f4f6;padding:2px 7px;border-radius:4px">' + _bsF(tx.balance, _BS.accountCurrency) + '</span>' + equivBalHTML + '</td>' +
            '</tr>';
        idx++;
    });

    var acctRows = _bsGetAccountDetailsRows(bank, reg);
    var pills = '';
    acctRows.forEach(function (r) {
        pills += '<div ' + S + '="background:#f9fafb;border:1px solid #e5e7eb;border-radius:6px;padding:6px 10px"><div ' + S + '="font-size:7px;color:#6b7280;text-transform:uppercase;font-weight:600">' + _bsE(r.label) + '</div><div ' + S + '="font-size:10px;font-weight:700;color:#111827;margin-top:1px">' + _bsE(r.val) + '</div></div>';
    });

    var P = '<div class="bs2-wrap"><div id="bs-page" ' + S + '="width:794px;min-height:1123px;background:#ffffff;padding:32px 36px;font-family:\'Inter\',-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,sans-serif;color:#111827;box-shadow:0 10px 30px rgba(0,0,0,.15);box-sizing:border-box;border-radius:8px;margin:0 auto;flex-shrink:0">';

    // Neobank Modern Header
    P += '<div ' + S + '="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px">';
    P += '<div>' + logo + '</div>';
    P += '<div ' + S + '="text-align:right"><span ' + S + '="background:' + color + ';color:#fff;font-size:9px;font-weight:700;padding:3px 10px;border-radius:12px;letter-spacing:.5px;text-transform:uppercase">' + _bsE(_BS.accountCurrency) + ' Account</span><div ' + S + '="font-size:8px;color:#6b7280;margin-top:4px">' + _bsTerm('statementPeriod') + ': ' + _bsD(fromD) + ' – ' + _bsD(toD) + '</div></div>';
    P += '</div>';

    if (equiv.active) {
        P += '<div ' + S + '="margin-bottom:16px;padding:6px 12px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:6px;font-size:9px;color:#0369a1;display:flex;align-items:center;justify-content:space-between">' +
            '<span>💱 <strong>Dual-Currency Rate:</strong> 1 ' + _bsE(equiv.baseCurrency) + ' = ' + equiv.rate + ' ' + _bsE(equiv.targetCurrency) + ' (National Equivalent)</span>' +
            '<span style="font-weight:600;font-size:8px;background:#e0f2fe;padding:2px 6px;border-radius:4px">' + _bsE(equiv.targetCurrency) + ' Reference</span>' +
            '</div>';
    }

    // Account Holder & Metadata Grid
    P += '<div ' + S + '="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin-bottom:18px">' + pills + '</div>';

    var opEq = equiv.active ? '<div style="font-size:8px;font-weight:500;color:#6b7280;margin-top:2px">≈ ' + _bsF(_BS.openingBalance * equiv.rate, equiv.targetCurrency) + '</div>' : '';
    var crEq = equiv.active ? '<div style="font-size:8px;font-weight:500;color:#059669;margin-top:2px">≈ +' + _bsF(_BS.totalCredits * equiv.rate, equiv.targetCurrency) + '</div>' : '';
    var dbEq = equiv.active ? '<div style="font-size:8px;font-weight:500;color:#dc2626;margin-top:2px">≈ -' + _bsF(_BS.totalDebits * equiv.rate, equiv.targetCurrency) + '</div>' : '';
    var clEq = equiv.active ? '<div style="font-size:8px;font-weight:500;color:rgba(255,255,255,.8);margin-top:2px">≈ ' + _bsF(_BS.closingBalance * equiv.rate, equiv.targetCurrency) + '</div>' : '';

    // 4 Modern Pastel Metric Cards
    P += '<div ' + S + '="display:flex;gap:10px;margin-bottom:20px">';
    P += '<div class="bs-neo-stat-card"><div ' + S + '="font-size:8px;font-weight:600;color:#6b7280;text-transform:uppercase">' + _bsTerm('openingBalance') + '</div><div ' + S + '="font-size:14px;font-weight:800;color:#111827;margin-top:3px">' + _bsF(_BS.openingBalance, _BS.accountCurrency) + '</div>' + opEq + '</div>';
    P += '<div class="bs-neo-stat-card"><div ' + S + '="font-size:8px;font-weight:600;color:#059669;text-transform:uppercase">' + _bsTerm('credits') + '</div><div ' + S + '="font-size:14px;font-weight:800;color:#059669;margin-top:3px">' + _bsF(_BS.totalCredits, _BS.accountCurrency, { withPlus: true }) + '</div>' + crEq + '</div>';
    P += '<div class="bs-neo-stat-card"><div ' + S + '="font-size:8px;font-weight:600;color:#dc2626;text-transform:uppercase">' + _bsTerm('debits') + '</div><div ' + S + '="font-size:14px;font-weight:800;color:#dc2626;margin-top:3px">-' + _bsF(_BS.totalDebits, _BS.accountCurrency) + '</div>' + dbEq + '</div>';
    P += '<div class="bs-neo-stat-card" ' + S + '="background:linear-gradient(135deg,' + color + ',#111827);color:#fff"><div ' + S + '="font-size:8px;font-weight:600;color:rgba(255,255,255,.8);text-transform:uppercase">' + _bsTerm('closingBalance') + '</div><div ' + S + '="font-size:15px;font-weight:900;color:#fff;margin-top:3px">' + _bsF(_BS.closingBalance, _BS.accountCurrency) + '</div>' + clEq + '</div>';
    P += '</div>';

    // Transactions Table
    P += '<div ' + S + '="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;margin-bottom:20px"><table ' + S + '="width:100%;border-collapse:collapse"><thead><tr ' + S + '="background:#f9fafb;border-bottom:1px solid #e5e7eb">' +
        '<th ' + S + '="padding:8px 12px;font-size:8px;font-weight:700;color:#4b5563;text-transform:uppercase;text-align:left">' + _bsTerm('date') + '</th>' +
        '<th ' + S + '="padding:8px 12px;font-size:8px;font-weight:700;color:#4b5563;text-transform:uppercase;text-align:left">' + _bsTerm('details') + '</th>' +
        '<th ' + S + '="padding:8px 12px;font-size:8px;font-weight:700;color:#4b5563;text-transform:uppercase;text-align:right">' + _bsTerm('amount') + '</th>' +
        '<th ' + S + '="padding:8px 12px;font-size:8px;font-weight:700;color:#4b5563;text-transform:uppercase;text-align:right">' + _bsTerm('balance') + '</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>';

    // Digital Verification Footer
    P += '<div ' + S + '="border-top:1px solid #e5e7eb;padding-top:14px;display:flex;justify-content:space-between;align-items:center">' +
        '<div ' + S + '="font-size:8px;color:#9ca3af;line-height:1.4">' + _bsTerm('disclaimer') + '<br>Digitally signed by ' + _bsE(bank.name) + ' · Document Ref: ' + _bsR(10000000, 99999999) + '</div>' +
        '<div ' + S + '="font-size:8px;color:#9ca3af;text-align:right">Generated ' + dateStr + ' · Official Electronic Statement</div>' +
        '</div>';

    P += '</div></div>';
    return P;
}

function _bsPreview() {
    return _BS.layoutStyle === 'neobank' ? _bsPreviewNeobank() : _bsPreviewClassic();
}

function _bsPreviewEmptyHTML() {
    return '<div class="bs2-wrap bs2-wrap-empty">' +
        '<div class="bs-empty-state">' +
        '<div class="bs-empty-icon">🏦</div>' +
        '<div class="bs-empty-title">Official Bank Statement Preview</div>' +
        '<div class="bs-empty-desc">Configure region, bank institution, account requisites, and transaction parameters on the left, then click <b>⚡ GENERATE STATEMENT</b> to render the complete document.</div>' +
        '<div class="bs-empty-hint">A4 Vector Document · Real-Time Preview</div>' +
        '</div></div>';
}

// ──────────────────────────────────────────
// UI RENDERER & INTERACTION
// ──────────────────────────────────────────
function _renderBankStatementGenerator() {
    var area = document.getElementById('content-area'), bar = document.getElementById('stats-bar');
    if (bar) { bar.style.display = 'none'; bar.innerHTML = ''; }
    var gen = _CK.generator;

    var mi = { proxy: '🌐', bin: '🔢', card: '💳', ip: '📡', auto: '🔍', glue: '🔗', 'cc-glue': '🃏', generator: '📄' };
    var ml = { proxy: 'Proxy', bin: 'BIN', card: 'Card', ip: 'IP', auto: 'Auto', glue: 'Glue', 'cc-glue': 'CC Glue', generator: 'Generator' };
    var mh = ''; for (var k in mi) mh += '<button class="ck-mode-btn ' + (_CK.mode === k ? 'active' : '') + '" data-mode="' + k + '"><span class="ck-mode-icon">' + mi[k] + '</span><span class="ck-mode-label">' + ml[k] + '</span></button>';

    // Set default initial values
    if (!_BS.dateTo) { _BS.dateTo = new Date().toISOString().slice(0, 10); }
    if (!_BS.dateFrom) { var df = new Date(); df.setDate(df.getDate() - 29); _BS.dateFrom = df.toISOString().slice(0, 10); }
    if (!_BS.accountNumber) _BS.accountNumber = _bsR(10000000, 99999999).toString();
    if (!_BS.routingNumber) _BS.routingNumber = _bsR(100000, 999999).toString();
    if (!_BS.iban && (_BS.country === 'uk' || _BS.country === 'eu' || _BS.country === 'international')) {
        _BS.iban = 'GB' + _bsR(10, 99) + 'REVO' + _bsR(10000000, 99999999) + _bsR(10, 99);
    }
    if (!_BS.bic && (_BS.country === 'eu' || _BS.country === 'international')) {
        _BS.bic = 'REVOGB21';
    }
    if (!_BS.dateOpened) { var o = new Date(); o.setFullYear(o.getFullYear() - 1); _BS.dateOpened = _bsD(o, 'DD MMM YYYY'); }

    // Quick-select country buttons & full world catalog
    var core = typeof _BS_CORE !== 'undefined' ? _BS_CORE : null;
    var allCountries = (core && core.ALL_COUNTRIES) || [];
    var quickGeos = [
        { id: 'ae', code: 'AE', flag: '🇦🇪', name: 'UAE' },
        { id: 'nz', code: 'NZ', flag: '🇳🇿', name: 'New Zealand' },
        { id: 'au', code: 'AU', flag: '🇦🇺', name: 'Australia' },
        { id: 'za', code: 'ZA', flag: '🇿🇦', name: 'South Africa (Africa)' },
        { id: 'kr', code: 'KR', flag: '🇰🇷', name: 'South Korea' },
        { id: 'cn', code: 'CN', flag: '🇨🇳', name: 'China' },
        { id: 'jp', code: 'JP', flag: '🇯🇵', name: 'Japan' },
        { id: 'us', code: 'US', flag: '🇺🇸', name: 'USA' },
        { id: 'gb', code: 'GB', flag: '🇬🇧', name: 'UK' },
        { id: 'eu', code: 'EU', flag: '🇪🇺', name: 'Europe' },
        { id: 'de', code: 'DE', flag: '🇩🇪', name: 'Germany' },
        { id: 'fr', code: 'FR', flag: '🇫🇷', name: 'France' },
        { id: 'ca', code: 'CA', flag: '🇨🇦', name: 'Canada' },
        { id: 'sg', code: 'SG', flag: '🇸🇬', name: 'Singapore' },
        { id: 'br', code: 'BR', flag: '🇧🇷', name: 'Brazil' },
        { id: 'tr', code: 'TR', flag: '🇹🇷', name: 'Turkey' },
        { id: 'sa', code: 'SA', flag: '🇸🇦', name: 'Saudi Arabia' },
        { id: 'in', code: 'IN', flag: '🇮🇳', name: 'India' },
        { id: 'ru', code: 'RU', flag: '🇷🇺', name: 'Russia' },
        { id: 'international', code: 'INT', flag: '🌐', name: 'Global Neobank' }
    ];

    var curCountryNormalized = (_BS.country || 'japan').toLowerCase();
    var countryButtons = '';
    quickGeos.forEach(function (g) {
        var isAct = curCountryNormalized === g.id || curCountryNormalized === g.code.toLowerCase();
        countryButtons += '<button class="bs-country-btn ' + (isAct ? 'active' : '') + '" data-country="' + g.id + '" title="' + g.name + '">' + g.flag + ' ' + g.code + '</button>';
    });

    // Full country dropdown options (all world ISO-2 countries)
    var countrySelectOpts = '';
    allCountries.forEach(function (c) {
        var isSel = curCountryNormalized === c.code.toLowerCase() || curCountryNormalized === c.name.toLowerCase();
        countrySelectOpts += '<option value="' + c.code.toLowerCase() + '"' + (isSel ? ' selected' : '') + '>' + c.flag + ' ' + c.code + ' — ' + c.name + ' (' + c.currency + ')</option>';
    });

    // Dynamic Term Display options matching current geo language
    var reg = _bsRegion();
    var langNames = (core && core.LANG_NAMES) || {};
    var localLangName = langNames[reg.lang] || (reg.lang ? reg.lang.toUpperCase() : 'Local');
    var termOpts = '';
    if (reg.lang && reg.lang !== 'en') {
        termOpts += '<option value="bilingual"' + (_BS.termMode === 'bilingual' ? ' selected' : '') + '>Bilingual (' + localLangName + ' / English)</option>' +
                    '<option value="local"' + (_BS.termMode === 'local' ? ' selected' : '') + '>' + localLangName + ' only (1 language)</option>' +
                    '<option value="english"' + (_BS.termMode === 'english' ? ' selected' : '') + '>English only (1 language)</option>';
    } else {
        termOpts += '<option value="english"' + (_BS.termMode === 'english' ? ' selected' : '') + '>English only (1 language)</option>' +
                    '<option value="bilingual"' + (_BS.termMode === 'bilingual' ? ' selected' : '') + '>Bilingual (English / English)</option>';
    }

    // Bank options for current country (plus Custom Bank option)
    var bOpts = '';
    var banks = reg.banks || _BS_BANKS.japan;
    for (var bk in banks) {
        bOpts += '<option value="' + bk + '"' + (_BS.bank === bk ? ' selected' : '') + '>' + banks[bk].short + '</option>';
    }
    bOpts += '<option value="custom"' + (_BS.bank === 'custom' ? ' selected' : '') + '>✏️ + Custom Bank / Ввести свой банк...</option>';

    // Currencies options & Dual-currency options
    var currencies = (typeof _BS_CORE !== 'undefined' && _BS_CORE.CURRENCIES) || { USD: { code: 'USD' }, EUR: { code: 'EUR' }, GBP: { code: 'GBP' }, JPY: { code: 'JPY' } };
    var curOpts = '';
    var equivCur = _BS.equivalentCurrency || reg.defaultCurrency || 'JPY';
    var equivCurOpts = '';
    for (var cc in currencies) {
        curOpts += '<option value="' + cc + '"' + (_BS.accountCurrency === cc ? ' selected' : '') + '>' + cc + ' (' + currencies[cc].symbol + ')</option>';
        equivCurOpts += '<option value="' + cc + '"' + (equivCur === cc ? ' selected' : '') + '>' + cc + ' (' + currencies[cc].symbol + ')</option>';
    }

    // Custom Bank Box HTML if Custom Bank is chosen
    var customBankHTML = '';
    if (_BS.bank === 'custom') {
        customBankHTML = '<div class="bs-custom-bank-box" style="margin-top:6px;margin-bottom:8px;padding:8px 10px;background:rgba(255,255,255,.03);border:1px dashed rgba(129,140,248,.35);border-radius:6px;display:flex;flex-direction:column;gap:6px">' +
            '<div style="font-size:10px;font-weight:700;color:#a5b4fc;display:flex;align-items:center;gap:4px"><span>✏️</span> Custom Bank Details</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
            '<div class="bs-fg" style="flex:2;min-width:130px"><label class="bs-label">Custom Bank Name</label><input class="bs-input" id="bs-custom-bank-name" placeholder="e.g. Pacific Trust Bank" value="' + _bsE(_BS.customBankName) + '"></div>' +
            '<div class="bs-fg" style="flex:2;min-width:130px"><label class="bs-label">Subtitle / Group</label><input class="bs-input" id="bs-custom-bank-sub" placeholder="e.g. Private Banking Corp." value="' + _bsE(_BS.customBankSub) + '"></div>' +
            '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
            '<div class="bs-fg" style="flex:2;min-width:130px"><label class="bs-label">Address</label><input class="bs-input" id="bs-custom-bank-addr" placeholder="e.g. 100 Financial Way, Tokyo" value="' + _bsE(_BS.customBankAddr) + '"></div>' +
            '<div class="bs-fg" style="flex:1;min-width:90px"><label class="bs-label">Phone</label><input class="bs-input" id="bs-custom-bank-phone" placeholder="e.g. +81 3 5555 0199" value="' + _bsE(_BS.customBankPhone) + '"></div>' +
            '<div class="bs-fg" style="flex:1;min-width:90px"><label class="bs-label">Website</label><input class="bs-input" id="bs-custom-bank-web" placeholder="e.g. pacifictrust.jp" value="' + _bsE(_BS.customBankWeb) + '"></div>' +
            '</div></div>';
    }

    // Date formats options
    var dateFormats = ['DD.MM.YYYY', 'MM/DD/YYYY', 'YYYY/MM/DD', 'DD MMM YYYY', 'MMM DD, YYYY'];
    var dfOpts = '';
    dateFormats.forEach(function (df) {
        dfOpts += '<option value="' + df + '"' + (_BS.dateFormat === df ? ' selected' : '') + '>' + df + '</option>';
    });

    // Preset Bank Brand Colors
    var bankCur = _bsB();
    if (!_BS.brandColor) _BS.brandColor = bankCur.color || '#cc0000';
    var colorPresets = ['#cc0000', '#117ACA', '#00AEEF', '#0018A8', '#00915A', '#0051A5', '#FFCC00', '#E11B22', '#0075EB', '#9FE870', '#111827'];
    var colorDotsHTML = '';
    colorPresets.forEach(function (c) {
        colorDotsHTML += '<div class="bs-color-preset" style="background:' + c + '" data-color="' + c + '" title="' + c + '"></div>';
    });

    // Custom Transactions List HTML
    var customTxListHTML = '';
    var ctxs = _BS.customTransactions || [];
    if (ctxs.length === 0) {
        customTxListHTML = '<div style="font-size:10px;color:#94a3b8;font-style:italic;margin-top:6px;line-height:1.4">' +
            'No custom transactions yet. Select Minus (-) or Plus (+), enter merchant and amount, then click <b>➕ ADD</b>.' +
            '</div>';
    } else {
        customTxListHTML = '<div class="bs-ctx-list" style="margin-top:8px;display:flex;flex-direction:column;gap:5px;max-height:160px;overflow-y:auto;padding-right:2px">';
        ctxs.forEach(function (ctx) {
            var isCr = ctx.type === 'credit';
            var badgeBg = isCr ? '#dcfce7' : '#fee2e2';
            var badgeCol = isCr ? '#15803d' : '#b91c1c';
            var amtCol = isCr ? '#4ade80' : '#f87171';
            var sign = isCr ? '+' : '-';
            var typeLabel = isCr ? '+ Пополнение' : '− Списание';
            customTxListHTML += '<div style="display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:5px;padding:5px 8px;font-size:11px">' +
                '<div style="display:flex;align-items:center;gap:6px;overflow:hidden">' +
                '<span style="font-size:8px;font-weight:800;background:' + badgeBg + ';color:' + badgeCol + ';padding:1px 5px;border-radius:3px;white-space:nowrap">' + typeLabel + '</span>' +
                '<span style="color:#94a3b8;font-size:10px;white-space:nowrap">' + _bsE(ctx.date) + '</span>' +
                '<span style="font-weight:600;color:#f1f5f9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px" title="' + _bsE(ctx.desc) + '">' + _bsE(ctx.desc) + '</span>' +
                '</div>' +
                '<div style="display:flex;align-items:center;gap:8px;flex-shrink:0">' +
                '<span style="font-weight:700;' + amtCol + '">' + sign + _bsF(ctx.amount, _BS.accountCurrency) + '</span>' +
                '<button type="button" class="bs-ctx-del-btn" data-ctx-id="' + _bsE(ctx.id) + '" style="background:transparent;border:none;color:#ef4444;cursor:pointer;font-size:12px;padding:2px 4px;line-height:1;border-radius:3px" title="Delete custom transaction">✕</button>' +
                '</div>' +
                '</div>';
        });
        customTxListHTML += '</div>';
    }

    area.innerHTML =
        '<div class="ck-container bs-ck-container">' +
        '<div class="ck-header"><div class="ck-title"><span class="ck-icon">🏦</span><span>BANK STATEMENT GENERATOR</span></div><div class="ck-modes">' + mh + '</div></div>' +
        '<div class="ck-proto-bar"><span class="ck-proto-label">Type:</span>' +
        '<button class="ck-proto-btn ' + (gen.type === 'tepco' ? 'active' : '') + '" data-billtype="tepco">⚡ TEPCO Electricity</button>' +
        '<button class="ck-proto-btn ' + (gen.type === 'water' ? 'active' : '') + '" data-billtype="water">💧 Water Bill</button>' +
        '<button class="ck-proto-btn ' + (gen.type === 'creditcard' ? 'active' : '') + '" data-billtype="creditcard">💳 Credit Card</button>' +
        '<button class="ck-proto-btn ' + (gen.type === 'driverlicense' ? 'active' : '') + '" data-billtype="driverlicense">🪪 Driver License</button>' +
        '<button class="ck-proto-btn ' + (gen.type === 'zipprocessor' ? 'active' : '') + '" data-billtype="zipprocessor">📦 ZIP Processor</button>' +
        '<button class="ck-proto-btn ' + (gen.type === 'bankstatement' ? 'active' : '') + '" data-billtype="bankstatement">🏦 Bank Statement</button>' +
        '<button class="ck-proto-btn ' + (gen.type === 'cleanname' ? 'active' : '') + '" data-billtype="cleanname">🧹 Clean Name</button></div>' +

        '<div class="bs-workspace">' +
        // Left Column: Scrollable Settings Form
        '<div class="bs-sidebar-col">' +
        '<div class="bs-form">' +

        // Section 1: Regional Preset & Branding
        '<div class="bs-section-title">🌍 1. REGIONAL PRESET & BRANDING</div>' +
        '<div class="bs-form-row" style="margin-bottom:6px">' +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;flex:1">' + countryButtons + '</div>' +
        '</div>' +

        '<div class="bs-form-row" style="margin-bottom:8px;align-items:flex-end">' +
        '<div class="bs-fg" style="flex:1;min-width:200px"><label class="bs-label">All World Countries (ISO-2 Code)</label><select class="bs-select" id="bs-country-select">' + countrySelectOpts + '</select></div>' +
        '<button class="bs-autofill-btn" id="bs-autofill" style="height:28px" title="Autofill from active card/profile in Cards database">⚡ Auto-fill Profile</button>' +
        '</div>' +

        '<div class="bs-form-row">' +
        '<div class="bs-fg" style="flex:1;min-width:170px"><label class="bs-label">Bank Institution</label><select class="bs-select" id="bs-bank">' + bOpts + '</select></div>' +
        '<div class="bs-fg bs-fg-sm" style="flex:1;min-width:110px"><label class="bs-label">Currency</label><select class="bs-select" id="bs-currency">' + curOpts + '</select></div>' +
        '</div>' +
        customBankHTML +

        '<div class="bs-form-row" style="align-items:center;background:rgba(255,255,255,.02);padding:6px 10px;border-radius:4px;border:1px solid rgba(255,255,255,.06);margin-bottom:8px">' +
        '<label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#38bdf8;cursor:pointer;white-space:nowrap;margin-right:12px">' +
        '<input type="checkbox" id="bs-show-equiv" ' + (_BS.showEquivalent ? 'checked' : '') + '> 💱 Dual Currency Equivalent' +
        '</label>' +
        '<div class="bs-fg bs-fg-sm" style="flex:1;min-width:130px;margin-bottom:0">' +
        '<label class="bs-label" style="font-size:9px">National Equiv. Currency</label>' +
        '<select class="bs-select" id="bs-equiv-currency" style="height:26px;font-size:11px">' + equivCurOpts + '</select>' +
        '</div></div>' +

        '<div class="bs-form-row">' +
        '<div class="bs-fg bs-fg-sm" style="flex:1;min-width:140px"><label class="bs-label">Term Display (Language)</label><select class="bs-select" id="bs-termmode">' + termOpts + '</select></div>' +
        '<div class="bs-fg bs-fg-sm" style="flex:1;min-width:130px"><label class="bs-label">Date Format</label><select class="bs-select" id="bs-dateformat">' + dfOpts + '</select></div>' +
        '<div class="bs-fg bs-fg-sm" style="flex:1;min-width:110px"><label class="bs-label">Layout Style</label><select class="bs-select" id="bs-layout">' +
        '<option value="classic"' + (_BS.layoutStyle === 'classic' ? ' selected' : '') + '>Classic Bank</option>' +
        '<option value="neobank"' + (_BS.layoutStyle === 'neobank' ? ' selected' : '') + '>Modern Neobank</option>' +
        '</select></div>' +
        '</div>' +

        '<div class="bs-form-row" style="align-items:center;justify-content:space-between">' +
        '<div class="bs-fg" style="flex:1"><label class="bs-label">Brand Color</label><div class="bs-color-picker-wrap"><input type="color" class="bs-color-input" id="bs-brand-color" value="' + _BS.brandColor + '">' + colorDotsHTML + '</div></div>' +
        '<label class="bs-logo-btn">' + (_BS.logoImage ? '✅ Custom Logo' : '📁 Upload Logo') + '<input type="file" id="bs-logo-input" accept="image/*" hidden></label>' +
        '</div>' +

        // Section 2: Account Holder & Requisites
        '<div class="bs-section-title">👤 2. ACCOUNT HOLDER & REQUISITES</div>' +
        '<div class="bs-form-row">' +
        '<div class="bs-fg" style="flex:1;min-width:170px"><label class="bs-label">Full Name</label><input class="bs-input" id="bs-name" value="' + _bsE(_BS.holderName) + '"></div>' +
        '<div class="bs-fg" style="flex:1;min-width:140px"><label class="bs-label">Card Number</label><input class="bs-input" id="bs-card" value="' + _bsE(_BS.cardNumber) + '"></div>' +
        '</div>' +

        '<div class="bs-form-row">' +
        '<div class="bs-fg" style="flex:1;min-width:140px"><label class="bs-label">Account Type</label><input class="bs-input" id="bs-actype" value="' + _bsE(_BS.accountType) + '"></div>' +
        '<div class="bs-fg" style="flex:1;min-width:120px"><label class="bs-label">Date Opened</label><input class="bs-input" id="bs-opened" value="' + _bsE(_BS.dateOpened) + '"></div>' +
        '</div>' +

        '<div class="bs-form-row">' +
        '<div class="bs-fg" style="flex:1;min-width:140px"><label class="bs-label">Primary ID (' + _bsE(bankCur.bsbLabel || 'Routing / Sort / BSB') + ')</label><input class="bs-input" id="bs-routing" value="' + _bsE(_BS.routingNumber) + '"></div>' +
        '<div class="bs-fg" style="flex:1;min-width:120px"><label class="bs-label">Account #</label><input class="bs-input" id="bs-acct" value="' + _bsE(_BS.accountNumber) + '"></div>' +
        '</div>' +

        '<div class="bs-form-row">' +
        '<div class="bs-fg" style="flex:1;min-width:150px"><label class="bs-label">IBAN (EU/UK/INT)</label><input class="bs-input" id="bs-iban" placeholder="Optional" value="' + _bsE(_BS.iban || '') + '"></div>' +
        '<div class="bs-fg bs-fg-sm" style="flex:1;min-width:100px"><label class="bs-label">BIC / SWIFT</label><input class="bs-input" id="bs-bic" placeholder="Optional" value="' + _bsE(_BS.bic || '') + '"></div>' +
        '</div>' +

        '<div class="bs-form-row">' +
        '<div class="bs-fg" style="flex:1;min-width:100%"><label class="bs-label">Address Line 1</label><input class="bs-input" id="bs-addr1" value="' + _bsE(_BS.address1) + '"></div>' +
        '</div>' +

        '<div class="bs-form-row">' +
        '<div class="bs-fg" style="flex:1;min-width:100%"><label class="bs-label">Address Line 2</label><input class="bs-input" id="bs-addr2" value="' + _bsE(_BS.address2) + '"></div>' +
        '</div>' +

        '<div class="bs-form-row">' +
        '<div class="bs-fg" style="flex:1;min-width:90px"><label class="bs-label">City</label><input class="bs-input" id="bs-city" value="' + _bsE(_BS.city) + '"></div>' +
        '<div class="bs-fg" style="flex:1;min-width:90px"><label class="bs-label">State / Region</label><input class="bs-input" id="bs-state" value="' + _bsE(_BS.state) + '"></div>' +
        '<div class="bs-fg bs-fg-sm" style="flex:1;min-width:80px"><label class="bs-label">ZIP / Postal</label><input class="bs-input" id="bs-zip" value="' + _bsE(_BS.zip) + '"></div>' +
        '</div>' +

        // Section 3: Transaction Engine & FX Traveler Setup
        '<div class="bs-section-title">✈️ 3. TRANSACTIONS GENERATOR & FX TRAVELER MODE</div>' +
        '<div class="bs-form-row">' +
        '<div class="bs-fg" style="flex:1;min-width:100%"><label class="bs-label">Scenario Preset</label><select class="bs-select" id="bs-scenario">' +
        '<option value="everyday"' + (_BS.scenario === 'everyday' ? ' selected' : '') + '>🛒 Everyday (Supermarket, Gas, Cafes)</option>' +
        '<option value="travel"' + (_BS.scenario === 'travel' ? ' selected' : '') + '>✈️ Travel (Hotels, Flights, Grab/Uber, Duty Free)</option>' +
        '<option value="business"' + (_BS.scenario === 'business' ? ' selected' : '') + '>💼 Business / SaaS (AWS, Google, OpenAI, Slack)</option>' +
        '<option value="subscriptions"' + (_BS.scenario === 'subscriptions' ? ' selected' : '') + '>🔄 Subscriptions (Netflix, Spotify, Apple, ChatGPT)</option>' +
        '<option value="mixed"' + (_BS.scenario === 'mixed' ? ' selected' : '') + '>🔀 Mixed Realistic Balance</option>' +
        '</select></div>' +
        '</div>' +

        '<div class="bs-form-row" style="align-items:center">' +
        '<div class="bs-fg" style="flex:1;min-width:160px">' +
        '<label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#f59e0b;cursor:pointer;height:28px">' +
        '<input type="checkbox" id="bs-traveler-mode" ' + (_BS.travelerMode ? 'checked' : '') + '> 🌐 Traveler Multi-Currency (FX)' +
        '</label></div>' +
        '</div>' +

        '<div class="bs-form-row">' +
        '<div class="bs-fg" style="flex:1;min-width:150px"><label class="bs-label">FX Settlement Mode</label><select class="bs-select" id="bs-fxmode">' +
        '<option value="markup"' + (_BS.fxSettlementMode === 'markup' ? ' selected' : '') + '>Bank FX Fee (+1.5%)</option>' +
        '<option value="direct"' + (_BS.fxSettlementMode === 'direct' ? ' selected' : '') + '>Direct Interbank Rate</option>' +
        '<option value="subaccount"' + (_BS.fxSettlementMode === 'subaccount' ? ' selected' : '') + '>Multi-Currency Pocket (0% Fee)</option>' +
        '</select></div>' +
        '<div class="bs-fg" style="flex:1;min-width:140px"><label class="bs-label">POS Truncation</label><select class="bs-select" id="bs-trunc">' +
        '<option value="0"' + (_BS.truncationLength === 0 ? ' selected' : '') + '>Full Descriptors</option>' +
        '<option value="22"' + (_BS.truncationLength === 22 ? ' selected' : '') + '>22 chars (POS terminal)</option>' +
        '<option value="28"' + (_BS.truncationLength === 28 ? ' selected' : '') + '>28 chars (ATM/Standard)</option>' +
        '<option value="35"' + (_BS.truncationLength === 35 ? ' selected' : '') + '>35 chars (Banking network)</option>' +
        '</select></div>' +
        '</div>' +

        // Quick Period Presets Row
        '<div class="bs-form-row" style="margin-bottom:6px;align-items:center;justify-content:space-between">' +
        '<label class="bs-label" style="margin-bottom:0">Period Presets</label>' +
        '<div style="display:flex;gap:4px">' +
        '<button type="button" class="bs-period-chip" data-period="1d" title="Statement for today / 1 day">⚡ 1 Day</button>' +
        '<button type="button" class="bs-period-chip" data-period="3d" title="Statement for last 3 days">⚡ 3 Days</button>' +
        '<button type="button" class="bs-period-chip" data-period="7d" title="Statement for last 7 days">⚡ 1 Week</button>' +
        '<button type="button" class="bs-period-chip" data-period="30d" title="Statement for last 30 days">⚡ 1 Month</button>' +
        '</div></div>' +

        '<div class="bs-form-row">' +
        '<div class="bs-fg" style="flex:1;min-width:95px"><label class="bs-label">Opening Bal.</label><input type="number" class="bs-input" id="bs-openbal" placeholder="Auto" value="' + (_BS.openingBalance || '') + '"></div>' +
        '<div class="bs-fg" style="flex:1;min-width:105px"><label class="bs-label">Date From</label><input type="date" class="bs-input" id="bs-from" value="' + _BS.dateFrom + '"></div>' +
        '<div class="bs-fg" style="flex:1;min-width:105px"><label class="bs-label">Date To</label><input type="date" class="bs-input" id="bs-to" value="' + _BS.dateTo + '"></div>' +
        '<div class="bs-fg bs-fg-sm" style="flex:1;min-width:130px"><label class="bs-label">Date Order</label><select class="bs-select" id="bs-sort-order">' +
        '<option value="desc"' + (_BS.sortOrder === 'desc' ? ' selected' : '') + '>⬇️ Newest First (Сверху свежие)</option>' +
        '<option value="asc"' + (_BS.sortOrder === 'asc' ? ' selected' : '') + '>⬆️ Oldest First (Сверху старые)</option>' +
        '</select></div>' +
        '</div>' +

        // Custom Transaction Box (Кастомная транзакция)
        '<div class="bs-custom-tx-panel" style="margin-top:8px;margin-bottom:8px;padding:10px 12px;background:rgba(255,255,255,.025);border:1px dashed rgba(99,102,241,.4);border-radius:6px;display:flex;flex-direction:column;gap:8px">' +
        '<div style="font-size:10px;font-weight:700;color:#a5b4fc;display:flex;align-items:center;justify-content:space-between">' +
        '<span>➕ ДОБАВИТЬ ТРАНЗАКЦИЮ</span>' +
        '<span style="font-size:9px;color:#94a3b8;font-weight:normal">Мгновенный пересчет баланса</span>' +
        '</div>' +

        // Segmented selector for Minus (Expense) vs Plus (Deposit)
        '<div style="display:flex;gap:6px;align-items:center">' +
        '<button type="button" class="bs-ctx-type-btn ' + (_BS.customTxType !== 'credit' ? 'active-debit' : '') + '" data-type="debit" style="flex:1;height:28px;border-radius:4px;border:1px solid ' + (_BS.customTxType !== 'credit' ? '#ef4444' : 'rgba(255,255,255,.1)') + ';background:' + (_BS.customTxType !== 'credit' ? 'rgba(239,68,68,.25)' : 'rgba(255,255,255,.03)') + ';color:' + (_BS.customTxType !== 'credit' ? '#fca5a5' : '#94a3b8') + ';font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px">➖ Минус / Списание (-)</button>' +
        '<button type="button" class="bs-ctx-type-btn ' + (_BS.customTxType === 'credit' ? 'active-credit' : '') + '" data-type="credit" style="flex:1;height:28px;border-radius:4px;border:1px solid ' + (_BS.customTxType === 'credit' ? '#22c55e' : 'rgba(255,255,255,.1)') + ';background:' + (_BS.customTxType === 'credit' ? 'rgba(34,197,94,.25)' : 'rgba(255,255,255,.03)') + ';color:' + (_BS.customTxType === 'credit' ? '#86efac' : '#94a3b8') + ';font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px">➕ Плюс / Депозит (+)</button>' +
        '</div>' +

        '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:flex-end">' +
        '<div class="bs-fg" style="flex:1;min-width:110px;margin-bottom:0"><label class="bs-label" style="font-size:9px">Date / Дата</label><input type="date" class="bs-input" id="bs-ctx-date" value="' + (_BS.dateTo || new Date().toISOString().slice(0, 10)) + '"></div>' +
        '<div class="bs-fg" style="flex:2;min-width:140px;margin-bottom:0"><label class="bs-label" style="font-size:9px">Store / Merchant (Amazon, Shop...)</label><input type="text" class="bs-input" id="bs-ctx-desc" placeholder="e.g. Amazon, Apple Store"></div>' +
        '<div class="bs-fg bs-fg-sm" style="flex:1;min-width:95px;margin-bottom:0"><label class="bs-label" style="font-size:9px">Amount (' + _bsE(_BS.accountCurrency) + ')</label><input type="number" step="any" min="0.01" class="bs-input" id="bs-ctx-amount" placeholder="349.00"></div>' +
        '<button type="button" class="bs-gen-btn" id="bs-ctx-add-btn" style="height:28px;padding:0 14px;background:#4f46e5;color:#fff;border:none;border-radius:4px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:4px">➕ ADD</button>' +
        '</div>' +
        customTxListHTML +
        '</div>' +

        // Section 4: Action Buttons (GENERATE, DOWNLOAD PDF, DOWNLOAD PNG)
        '<div class="bs-form-actions" style="margin-top:8px;padding-top:10px;border-top:1px solid rgba(255,255,255,.07);display:flex;flex-direction:column;gap:8px">' +
        '<button class="bs-gen-btn" id="bs-generate" style="width:100%;height:32px;font-size:12px">⚡ GENERATE STATEMENT</button>' +
        (_BS.generated ?
            '<div style="display:flex;gap:8px;width:100%">' +
            '<button class="bs-pdf-btn" id="bs-dl-pdf" style="flex:1;height:32px;display:inline-flex;align-items:center;justify-content:center;gap:6px">📄 Download PDF</button>' +
            '<button class="bs-pdf-btn" id="bs-dl-png" style="flex:1;height:32px;background:rgba(59,130,246,.15);border-color:rgba(59,130,246,.3);color:#60a5fa;display:inline-flex;align-items:center;justify-content:center;gap:6px">📥 Download PNG</button>' +
            '</div>' : '') +
        '</div>' +

        '</div>' + // .bs-form
        '</div>' + // .bs-sidebar-col

        // Right Column: Pinned / Wide Document Preview
        '<div class="bs-preview-col">' +
        '<div class="bs-preview-header">' +
        '<div class="bs-preview-header-title">' +
        '<span>📄</span><span>Statement Preview</span>' +
        '<span class="bs-preview-pill">' + (_BS.layoutStyle === 'neobank' ? 'Modern Neobank' : 'Classic Bank') + '</span>' +
        '<span class="bs-preview-pill bs-pill-cur">' + _bsE(_BS.accountCurrency) + '</span>' +
        '</div>' +
        (_BS.generated ?
            '<div class="bs-preview-header-actions">' +
            '<button class="bs-header-act-btn" id="bs-header-dl-pdf" title="Download PDF">📄 PDF</button>' +
            '<button class="bs-header-act-btn" id="bs-header-dl-png" title="Download PNG">📥 PNG</button>' +
            '</div>' : '') +
        '</div>' +
        (_BS.generated ? _bsPreview() : _bsPreviewEmptyHTML()) +
        '</div>' + // .bs-preview-col

        '</div>' + // .bs-workspace
        '</div>'; // .ck-container

    _bsBind();
}

function _bsBind() {
    var area = document.getElementById('content-area'), gen = _CK.generator;

    // Checker navigation tabs
    area.querySelectorAll('.ck-mode-btn').forEach(function (b) {
        b.addEventListener('click', function () {
            _CK.mode = b.dataset.mode;
            _updateSubHashSilent();
            if (_CK.mode === 'glue') _renderGlue();
            else if (_CK.mode === 'cc-glue') _renderCCGlue();
            else if (_CK.mode === 'generator') _renderGenerator();
            else renderChecker();
        });
    });

    // Generator sub-type buttons
    area.querySelectorAll('[data-billtype]').forEach(function (b) {
        b.addEventListener('click', function () {
            gen.type = b.dataset.billtype;
            gen.billData = null;
            _updateSubHashSilent();
            _renderGenerator();
        });
    });

    // Country Preset switcher helper
    function _bsSwitchCountry(cid) {
        if (!cid) return;
        _BS.country = cid.toLowerCase();
        var reg = _bsRegion();
        _BS.accountCurrency = reg.defaultCurrency || 'USD';
        _BS.equivalentCurrency = reg.defaultCurrency || 'USD';
        _BS.dateFormat = reg.defaultDateFormat || 'DD MMM YYYY';
        var firstBankKey = Object.keys(reg.banks || {})[0];
        _BS.bank = firstBankKey;
        var bk = reg.banks ? reg.banks[firstBankKey] : null;
        _BS.brandColor = bk ? bk.color : '#1e3c72';
        // Auto-adapt termMode to bilingual if non-English
        if (reg.lang !== 'en' && _BS.termMode !== 'local' && _BS.termMode !== 'english') {
            _BS.termMode = 'bilingual';
        }
        _BS.generated = false;
        _renderBankStatementGenerator();
    }

    // Country Preset buttons
    area.querySelectorAll('[data-country]').forEach(function (b) {
        b.addEventListener('click', function () {
            _bsSwitchCountry(b.dataset.country);
        });
    });

    // All Countries Dropdown Select
    var csEl = document.getElementById('bs-country-select');
    if (csEl) {
        csEl.addEventListener('change', function () {
            _bsSwitchCountry(this.value);
        });
    }

    // Bank selector (including Custom Bank)
    var bs = document.getElementById('bs-bank');
    if (bs) bs.addEventListener('change', function () {
        _BS.bank = this.value;
        if (_BS.bank === 'custom') {
            if (!_BS.customBankName) _BS.customBankName = 'Custom Bank';
        } else {
            var b = _bsB();
            if (b && b.color) _BS.brandColor = b.color;
        }
        _BS.generated = false;
        _renderBankStatementGenerator();
    });

    // Custom Bank Inputs
    var cName = document.getElementById('bs-custom-bank-name');
    if (cName) cName.addEventListener('input', function () {
        _BS.customBankName = this.value;
        if (_BS.generated) _renderBankStatementGenerator();
    });
    var cSub = document.getElementById('bs-custom-bank-sub');
    if (cSub) cSub.addEventListener('input', function () {
        _BS.customBankSub = this.value;
        if (_BS.generated) _renderBankStatementGenerator();
    });
    var cAddr = document.getElementById('bs-custom-bank-addr');
    if (cAddr) cAddr.addEventListener('input', function () {
        _BS.customBankAddr = this.value;
        if (_BS.generated) _renderBankStatementGenerator();
    });
    var cPhone = document.getElementById('bs-custom-bank-phone');
    if (cPhone) cPhone.addEventListener('input', function () {
        _BS.customBankPhone = this.value;
        if (_BS.generated) _renderBankStatementGenerator();
    });
    var cWeb = document.getElementById('bs-custom-bank-web');
    if (cWeb) cWeb.addEventListener('input', function () {
        _BS.customBankWeb = this.value;
        if (_BS.generated) _renderBankStatementGenerator();
    });

    // Currency selector
    var curEl = document.getElementById('bs-currency');
    if (curEl) curEl.addEventListener('change', function () {
        _BS.accountCurrency = this.value;
        var reg = _bsRegion();
        // If chosen currency differs from national currency, auto-enable equivalent!
        if (reg.defaultCurrency && this.value !== reg.defaultCurrency) {
            _BS.showEquivalent = true;
            _BS.equivalentCurrency = reg.defaultCurrency;
        }
        if (_BS.generated) _renderBankStatementGenerator();
    });

    // Dual Currency Equivalent Toggle & Selector
    var eqChk = document.getElementById('bs-show-equiv');
    if (eqChk) eqChk.addEventListener('change', function () {
        _BS.showEquivalent = this.checked;
        if (_BS.generated) _renderBankStatementGenerator();
    });

    var eqCur = document.getElementById('bs-equiv-currency');
    if (eqCur) eqCur.addEventListener('change', function () {
        _BS.equivalentCurrency = this.value;
        if (_BS.generated) _renderBankStatementGenerator();
    });

    // Terms mode selector
    var tmEl = document.getElementById('bs-termmode');
    if (tmEl) tmEl.addEventListener('change', function () {
        _BS.termMode = this.value;
        if (_BS.generated) _renderBankStatementGenerator();
    });

    // Date format selector
    var dfEl = document.getElementById('bs-dateformat');
    if (dfEl) dfEl.addEventListener('change', function () {
        _BS.dateFormat = this.value;
        if (_BS.generated) _renderBankStatementGenerator();
    });

    // Layout style selector
    var lyEl = document.getElementById('bs-layout');
    if (lyEl) lyEl.addEventListener('change', function () {
        _BS.layoutStyle = this.value;
        if (_BS.generated) _renderBankStatementGenerator();
    });

    // Brand color picker & preset dots
    var cp = document.getElementById('bs-brand-color');
    if (cp) cp.addEventListener('input', function () {
        _BS.brandColor = this.value;
        if (_BS.generated) _renderBankStatementGenerator();
    });

    area.querySelectorAll('.bs-color-preset').forEach(function (d) {
        d.addEventListener('click', function () {
            _BS.brandColor = d.dataset.color;
            if (_BS.generated) _renderBankStatementGenerator();
            else {
                var cIn = document.getElementById('bs-brand-color');
                if (cIn) cIn.value = _BS.brandColor;
            }
        });
    });

    // Logo file uploader
    var li = document.getElementById('bs-logo-input');
    if (li) li.addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (file) {
            var reader = new FileReader();
            reader.onload = function (evt) {
                _BS.logoImage = evt.target.result;
                _renderBankStatementGenerator();
            };
            reader.readAsDataURL(file);
        }
    });

    // Text inputs 2-way binding
    function b2(id, key) {
        var el = document.getElementById(id);
        if (el) el.addEventListener('input', function () {
            _BS[key] = this.value;
            if (_BS.generated) {
                // Live preview update
                var wrap = area.querySelector('.bs-preview-col');
                if (wrap) {
                    var oldP = wrap.querySelector('#bs-page');
                    if (oldP) {
                        var temp = document.createElement('div');
                        temp.innerHTML = _bsPreview();
                        var newP = temp.querySelector('#bs-page');
                        if (newP) oldP.parentNode.replaceChild(newP, oldP);
                    }
                }
            }
        });
    }

    b2('bs-name', 'holderName');
    b2('bs-card', 'cardNumber');
    b2('bs-actype', 'accountType');
    b2('bs-opened', 'dateOpened');
    b2('bs-routing', 'routingNumber');
    b2('bs-acct', 'accountNumber');
    b2('bs-iban', 'iban');
    b2('bs-bic', 'bic');
    b2('bs-addr1', 'address1');
    b2('bs-addr2', 'address2');
    b2('bs-city', 'city');
    b2('bs-state', 'state');
    b2('bs-zip', 'zip');

    // Scenario & Traveler
    var scEl = document.getElementById('bs-scenario');
    if (scEl) scEl.addEventListener('change', function () { _BS.scenario = this.value; });

    var tvEl = document.getElementById('bs-traveler-mode');
    if (tvEl) tvEl.addEventListener('change', function () { _BS.travelerMode = this.checked; });

    var fxEl = document.getElementById('bs-fxmode');
    if (fxEl) fxEl.addEventListener('change', function () { _BS.fxSettlementMode = this.value; });

    var trEl = document.getElementById('bs-trunc');
    if (trEl) trEl.addEventListener('change', function () { _BS.truncationLength = Number(this.value) || 0; });

    var obEl = document.getElementById('bs-openbal');
    if (obEl) obEl.addEventListener('input', function () { _BS.openingBalance = Number(this.value) || 0; });

    var fEl = document.getElementById('bs-from');
    if (fEl) fEl.addEventListener('change', function () { _BS.dateFrom = this.value; });

    var tEl = document.getElementById('bs-to');
    if (tEl) tEl.addEventListener('change', function () { _BS.dateTo = this.value; });

    // Date Sort Order Selector
    var soEl = document.getElementById('bs-sort-order');
    if (soEl) soEl.addEventListener('change', function () {
        _BS.sortOrder = this.value;
        if (_BS.generated && _BS.transactions && _BS.transactions.length > 0) {
            if (_BS.sortOrder === 'desc') {
                _BS.transactions.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
            } else {
                _BS.transactions.sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
            }
            _renderBankStatementGenerator();
        }
    });

    // Quick Date Period Chips (1 Day, 3 Days, 7 Days, 30 Days)
    area.querySelectorAll('.bs-period-chip').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var p = btn.dataset.period;
            var now = new Date();
            _BS.dateTo = now.toISOString().slice(0, 10);
            var fromD = new Date(now);
            if (p === '1d') {
                _BS.dateFrom = _BS.dateTo;
            } else if (p === '3d') {
                fromD.setDate(now.getDate() - 2);
                _BS.dateFrom = fromD.toISOString().slice(0, 10);
            } else if (p === '7d') {
                fromD.setDate(now.getDate() - 6);
                _BS.dateFrom = fromD.toISOString().slice(0, 10);
            } else if (p === '30d') {
                fromD.setDate(now.getDate() - 29);
                _BS.dateFrom = fromD.toISOString().slice(0, 10);
            }
            _bsGen();
            _renderBankStatementGenerator();
        });
    });

    // Custom Transaction: Add button handler
    // Custom Transaction: Type Toggle (Debit vs Credit)
    area.querySelectorAll('.bs-ctx-type-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            _BS.customTxType = btn.dataset.type === 'credit' ? 'credit' : 'debit';
            _renderBankStatementGenerator();
        });
    });

    // Custom Transaction: Add button handler
    var ctxAddBtn = document.getElementById('bs-ctx-add-btn');
    if (ctxAddBtn) {
        ctxAddBtn.addEventListener('click', function () {
            var dateInput = document.getElementById('bs-ctx-date');
            var descInput = document.getElementById('bs-ctx-desc');
            var amtInput = document.getElementById('bs-ctx-amount');

            var descVal = (descInput && descInput.value.trim()) || 'Amazon';
            var amtVal = amtInput ? parseFloat(amtInput.value) : 0;
            var dateVal = (dateInput && dateInput.value) || _BS.dateTo || new Date().toISOString().slice(0, 10);
            var typeVal = _BS.customTxType === 'credit' ? 'credit' : 'debit';

            if (!amtVal || isNaN(amtVal) || amtVal <= 0) {
                alert('Please enter a valid amount greater than 0 (e.g. 349).');
                if (amtInput) amtInput.focus();
                return;
            }

            if (!_BS.customTransactions) _BS.customTransactions = [];
            _BS.customTransactions.push({
                id: 'ctx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                date: dateVal,
                desc: descVal,
                type: typeVal,
                amount: Math.round(amtVal * 100) / 100
            });

            _bsGen();
            _renderBankStatementGenerator();
        });
    }

    // Custom Transaction: Delete button handler
    area.querySelectorAll('.bs-ctx-del-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var id = btn.dataset.ctxId;
            if (_BS.customTransactions && id) {
                _BS.customTransactions = _BS.customTransactions.filter(function (t) { return t.id !== id; });
                _bsGen();
                _renderBankStatementGenerator();
            }
        });
    });

    // Autofill from active card
    var afBtn = document.getElementById('bs-autofill');
    if (afBtn) afBtn.addEventListener('click', function () {
        if (typeof _CARDS !== 'undefined' && _CARDS.length > 0) {
            var c = _CARDS[0];
            if (c.card_holder) _BS.holderName = c.card_holder;
            if (c.card_number) _BS.cardNumber = c.card_number;
            if (c.address) _BS.address1 = c.address;
            if (c.city) _BS.city = c.city;
            if (c.state) _BS.state = c.state;
            if (c.zip) _BS.zip = c.zip;
            _renderBankStatementGenerator();
        }
    });

    // Generate Statement button
    var genBtn = document.getElementById('bs-generate');
    if (genBtn) genBtn.addEventListener('click', function () {
        _bsGen();
        _renderBankStatementGenerator();
    });

    // Download PDF handlers
    function dlPdf() {
        var page = document.getElementById('bs-page');
        if (!page) return;
        var bank = _bsB();
        var opt = {
            margin: 0,
            filename: (_BS.holderName.replace(/\s+/g, '_') || 'Statement') + '_' + (bank.short || 'Bank') + '.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, letterRendering: true },
            jsPDF: { unit: 'mm', format: _BS.pdfPageSize === 'letter' ? 'letter' : 'a4', orientation: 'portrait' }
        };
        if (typeof html2pdf !== 'undefined') {
            html2pdf().set(opt).from(page).save();
        } else {
            window.print();
        }
    }

    var dlPdfBtn = document.getElementById('bs-dl-pdf');
    if (dlPdfBtn) dlPdfBtn.addEventListener('click', dlPdf);
    var hPdfBtn = document.getElementById('bs-header-dl-pdf');
    if (hPdfBtn) hPdfBtn.addEventListener('click', dlPdf);

    // Download PNG handlers
    function dlPng() {
        var page = document.getElementById('bs-page');
        if (!page || typeof html2canvas === 'undefined') return;
        html2canvas(page, { scale: 2, useCORS: true }).then(function (canvas) {
            var link = document.createElement('a');
            var bank = _bsB();
            link.download = (_BS.holderName.replace(/\s+/g, '_') || 'Statement') + '_' + (bank.short || 'Bank') + '.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        });
    }

    var dlPngBtn = document.getElementById('bs-dl-png');
    if (dlPngBtn) dlPngBtn.addEventListener('click', dlPng);
    var hPngBtn = document.getElementById('bs-header-dl-png');
    if (hPngBtn) hPngBtn.addEventListener('click', dlPng);
}
