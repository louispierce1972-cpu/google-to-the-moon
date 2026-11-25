// Unit tests for Bank Statement Core (bankstatement-core.js). Run: node bankstatement-core.test.js
'use strict';
const assert = require('assert');
const Core = require('./bankstatement-core.js');

let passed = 0;
function test(name, fn) {
    try {
        fn();
        passed++;
        console.log('  ok  ' + name);
    } catch (e) {
        console.error('  FAIL ' + name + '\n       ' + e.message);
        process.exitCode = 1;
    }
}

console.log('─── bankstatement-core — Regional presets & Terms ───');

test('all required regions exist with proper banks', () => {
    const required = ['japan', 'us', 'uk', 'eu', 'canada', 'australia', 'singapore', 'international'];
    required.forEach(r => {
        assert.ok(Core.REGIONS[r], `Region ${r} must exist`);
        assert.ok(Object.keys(Core.REGIONS[r].banks).length >= 2, `Region ${r} must have at least 2 banks`);
    });
});

test('term resolution works for bilingual, local, and english modes', () => {
    // Japanese
    assert.strictEqual(Core.resolveTerm('openingBalance', 'ja', 'bilingual'), '前回残高 / Opening Balance');
    assert.strictEqual(Core.resolveTerm('openingBalance', 'ja', 'local'), '前回残高');
    assert.strictEqual(Core.resolveTerm('openingBalance', 'ja', 'english'), 'Opening Balance');

    // German
    assert.strictEqual(Core.resolveTerm('closingBalance', 'de', 'bilingual'), 'Schlusssaldo / Closing Balance');
    assert.strictEqual(Core.resolveTerm('closingBalance', 'de', 'local'), 'Schlusssaldo');
    assert.strictEqual(Core.resolveTerm('closingBalance', 'de', 'english'), 'Closing Balance');

    // English regions (US/UK)
    assert.strictEqual(Core.resolveTerm('accountType', 'en', 'bilingual'), 'Account Type');
});

console.log('─── bankstatement-core — Date & Money Formatting ───');

test('formatDate supports all requested regional patterns', () => {
    const d = new Date(2026, 10, 25); // 25 Nov 2026
    assert.strictEqual(Core.formatDate(d, 'DD.MM.YYYY'), '25.11.2026');
    assert.strictEqual(Core.formatDate(d, 'MM/DD/YYYY'), '11/25/2026');
    assert.strictEqual(Core.formatDate(d, 'YYYY/MM/DD'), '2026/11/25');
    assert.strictEqual(Core.formatDate(d, 'DD MMM YYYY'), '25 Nov 2026');
    assert.strictEqual(Core.formatDate(d, 'MMM DD, YYYY'), 'Nov 25, 2026');
});

test('formatMoney formats amounts with currency symbols and decimals', () => {
    // JPY (0 decimals)
    assert.strictEqual(Core.formatMoney(150000, 'JPY'), '¥150,000');
    // USD (2 decimals, prefix)
    assert.strictEqual(Core.formatMoney(2540.5, 'USD'), '$2,540.50');
    // EUR (after position)
    assert.strictEqual(Core.formatMoney(1200.75, 'EUR', { thousandSep: '.', decSep: ',' }), '1.200,75 €');
    // GBP (2 decimals, prefix)
    assert.strictEqual(Core.formatMoney(890.2, 'GBP'), '£890.20');
    // Plus sign for credits
    assert.strictEqual(Core.formatMoney(500, 'USD', { withPlus: true }), '+$500.00');
    // Negative amounts
    assert.strictEqual(Core.formatMoney(-45.2, 'USD'), '-$45.20');
});

console.log('─── bankstatement-core — FX Converter & Traveler ───');

test('convertFX computes cross rates and markup correctly', () => {
    const fx = Core.convertFX('EUR', 'THB', 100, 2.0); // 100 EUR to THB with 2% markup
    assert.strictEqual(fx.baseCurrency, 'EUR');
    assert.strictEqual(fx.targetCurrency, 'THB');
    assert.ok(fx.rate > 30, 'EUR to THB rate should be ~37');
    assert.strictEqual(fx.fee, 2.0, '2% of 100 EUR is 2 EUR');
});

test('truncateDescriptor truncates long descriptors appropriately', () => {
    const desc = 'STARBUCKS COFFEE STORE #00492 DOWNTOWN SQUARE';
    assert.strictEqual(Core.truncateDescriptor(desc, 0), desc);
    assert.strictEqual(Core.truncateDescriptor(desc, 22), 'STARBUCKS COFFEE STORE');
    assert.strictEqual(Core.truncateDescriptor(desc, 28), 'STARBUCKS COFFEE STORE #0049');
});

console.log('─── bankstatement-core — Transaction Generator & Balance Invariant ───');

test('generateStatementTransactions enforces exact balance formula', () => {
    const cfg = {
        country: 'us',
        accountCurrency: 'USD',
        dateFrom: '2026-11-01',
        dateTo: '2026-11-25',
        openingBalance: 5000.00,
        scenario: 'everyday',
        travelerMode: false
    };

    const res = Core.generateStatementTransactions(cfg);
    assert.strictEqual(res.openingBalance, 5000.00);
    assert.ok(res.transactions.length > 0, 'Should generate transactions');

    // Balance Invariant: Opening + Credits - Debits == Closing
    const expectedClosing = Math.round((res.openingBalance + res.totalCredits - res.totalDebits) * 100) / 100;
    assert.strictEqual(res.closingBalance, expectedClosing, 'Closing balance must exactly match Opening + Credits - Debits');

    // Verify running balance on each transaction
    let running = res.openingBalance;
    res.transactions.forEach((tx, idx) => {
        if (tx.type === 'credit') running += tx.amount;
        else running -= tx.amount;
        running = Math.round(running * 100) / 100;
        assert.strictEqual(tx.balance, running, `Running balance at index ${idx} must be consistent`);
    });
});

test('generateStatementTransactions produces FX details in traveler mode', () => {
    const cfg = {
        country: 'eu',
        accountCurrency: 'EUR',
        dateFrom: '2026-10-01',
        dateTo: '2026-10-25',
        openingBalance: 4200.00,
        scenario: 'travel',
        travelerMode: true,
        fxMarkupPercent: 1.5,
        fxSettlementMode: 'markup'
    };

    const res = Core.generateStatementTransactions(cfg);
    assert.ok(res.transactions.length > 0);

    const fxTxs = res.transactions.filter(t => t.fx !== null);
    assert.ok(fxTxs.length > 0, 'Should contain FX converted transactions in traveler mode');

    const firstFx = fxTxs[0];
    assert.ok(firstFx.fx.origCurrency, 'Must record original merchant currency');
    assert.ok(firstFx.fx.origAmount > 0, 'Must record original merchant amount');
    assert.ok(firstFx.fx.rate > 0, 'Must record conversion rate');
    assert.ok(firstFx.fx.settlementText.includes('FX Rate'), 'Must include human readable settlement details');
});

console.log(`\nAll ${passed} tests passed successfully!`);
