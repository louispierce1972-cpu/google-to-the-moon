// Unit tests for _ccgParseCardDump in creditcard-gen.js. Run: node creditcard-gen.test.js
'use strict';
const assert = require('assert');
const { _ccgParseCardDump } = require('./creditcard-gen.js');

let passed = 0;
function test(name, fn) {
    try { fn(); passed++; console.log('  ok  ' + name); }
    catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; }
}

test('extracts cardNumber, expiry, cvv, holderName, bankName, cardNetwork from emoji dump and ignores email/phone/billing/zip/price', () => {
    const sample = `
💳 CC: 4514 2345 2345 2345
📅 Validity: 11/28
🔐 CVV: 765
👶 Holder: name surname 
✉️ Email: jvan86@yahoo.ca
📞 Phone: 6048456519
🏷 Billing: CA, BC, Chilliwack, 8427 piper crescent
📦 ZIP: V2P 7M1
💰 Price: C$146,22
🏦 Bank: ROYAL BANK OF CANADA [CA]
📊 Card Type: PLATINUM VISA CREDIT
    `;
    const r = _ccgParseCardDump(sample);
    assert.ok(r);
    assert.strictEqual(r.cardNumber, '4514 2345 2345 2345');
    assert.strictEqual(r.expiry, '11/28');
    assert.strictEqual(r.cvv, '765');
    assert.strictEqual(r.holderName, 'NAME SURNAME');
    assert.strictEqual(r.bankName, 'ROYAL BANK OF CANADA');
    assert.strictEqual(r.cardNetwork, 'visa');
});

test('handles 4-digit year and pipe-delimited format', () => {
    const r1 = _ccgParseCardDump('Card: 4242-4242-4242-4242\nExp: 05/2029\nCVC: 888\nName: John Doe');
    assert.strictEqual(r1.cardNumber, '4242 4242 4242 4242');
    assert.strictEqual(r1.expiry, '05/29');
    assert.strictEqual(r1.cvv, '888');
    assert.strictEqual(r1.holderName, 'JOHN DOE');

    const r2 = _ccgParseCardDump('4514234523452345|11|28|765|name surname');
    assert.strictEqual(r2.cardNumber, '4514 2345 2345 2345');
    assert.strictEqual(r2.expiry, '11/28');
    assert.strictEqual(r2.cvv, '765');
    assert.strictEqual(r2.holderName, 'NAME SURNAME');
});

test('returns null for a plain single card number without extra structure', () => {
    assert.strictEqual(_ccgParseCardDump('4514 2345 2345 2345'), null);
    assert.strictEqual(_ccgParseCardDump(''), null);
});

console.log(`\n${passed} passed${process.exitCode ? ' — with FAILURES' : ''}`);
