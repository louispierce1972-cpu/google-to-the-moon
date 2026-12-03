// Unit tests for notes-flags.js. Run: node notes-flags.test.js
'use strict';
const assert = require('assert');
const F = require('./notes-flags.js');

let passed = 0;
function test(name, fn) {
    try { fn(); passed++; console.log('  ok  ' + name); }
    catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; }
}

test('detects ISO-2 tags (uppercase, standalone or bracketed)', () => {
    assert.strictEqual(F.analyze('CA batch 450003').cc, 'CA');
    assert.strictEqual(F.analyze('[ES] cards').cc, 'ES');
    assert.strictEqual(F.analyze('Cards-JP-12').cc, 'JP');
    assert.strictEqual(F.analyze('UK visa').cc, 'GB');
});

test('detects country names in English and Russian, case-insensitive', () => {
    assert.strictEqual(F.analyze('canada debit').cc, 'CA');
    assert.strictEqual(F.analyze('Spain prepaid').cc, 'ES');
    assert.strictEqual(F.analyze('United States gold').cc, 'US');
    assert.strictEqual(F.analyze('Япония бины').cc, 'JP');
    assert.strictEqual(F.analyze('США 10 карт').cc, 'US');
});

test('detects ISO-3 tags', () => {
    assert.strictEqual(F.analyze('USA run 2').cc, 'US');
    assert.strictEqual(F.analyze('batch CAN').cc, 'CA');
});

test('ignores lowercase 2-letter words and stop-listed tokens', () => {
    assert.strictEqual(F.analyze('notes in progress').cc, null);
    assert.strictEqual(F.analyze('OK NO CODE').cc, null);
    assert.strictEqual(F.analyze('Main').cc, null);
    assert.strictEqual(F.analyze('').cc, null);
});

test('leading flag emoji is manual: converted to ISO and stripped from the label', () => {
    const r = F.analyze('🇨🇦 Toronto batch');
    assert.strictEqual(r.cc, 'CA');
    assert.strictEqual(r.label, 'Toronto batch');
    assert.strictEqual(r.manual, true);
});

test('other leading emoji is preserved and suppresses auto-detection', () => {
    const r = F.analyze('🔥 CA hot list');
    assert.strictEqual(r.cc, null);
    assert.strictEqual(r.label, '🔥 CA hot list');
});

test('countCards: counts 13–19 digit card numbers with spaces/dashes, not other numbers', () => {
    const txt = '4242424242424242 09/28 123\n5474-1520-8220-4411|05|30\nphone 89991234567\n4111 1111 1111 1111';
    assert.strictEqual(F.countCards(txt), 3);
    assert.strictEqual(F.countCards(''), 0);
});

test('flagUrl: same CDN path as the rest of the app (uppercase ISO), null for unknown', () => {
    assert.ok(/\/images\/CA\.svg$/.test(F.flagUrl('CA')));
    assert.strictEqual(F.flagUrl('ZZ'), null);
    assert.strictEqual(F.flagUrl(null), null);
});

console.log(`\n${passed} passed${process.exitCode ? ' — with FAILURES' : ''}`);
