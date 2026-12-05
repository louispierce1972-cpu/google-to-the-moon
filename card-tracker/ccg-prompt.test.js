// Unit tests for ccg-prompt.js. Run: node ccg-prompt.test.js
'use strict';
const assert = require('assert');
const P = require('./ccg-prompt.js');

let passed = 0;
function test(name, fn) {
    try { fn(); passed++; console.log('  ok  ' + name); }
    catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; }
}

test('matchBinInSources: finds bank, brand, type, level from parser collected base', () => {
    const parserCards = [
        { number: '4297690173670094', bin: '429769', bank: 'RAKUTEN CARD CO., LTD.', brand: 'VISA', type: 'CREDIT', level: 'CLASSIC', country: 'JP' },
    ];
    const m = P.matchBinInSources('4297 6901 7367 0094', { parserCards });
    assert.ok(m);
    assert.strictEqual(m.bank, 'RAKUTEN CARD CO., LTD.');
    assert.strictEqual(m.network, 'visa');
    assert.strictEqual(m.type, 'CREDIT');
    assert.strictEqual(m.level, 'CLASSIC');
    assert.strictEqual(m.country, 'JP');
});

test('matchBinInSources: falls back to BIN_CACHE when parser base has no match', () => {
    const binCache = { '532610': { bin: '532610', bank: 'Mizuho Bank', brand: 'MASTERCARD', type: 'DEBIT', level: 'GOLD', country: 'JP' } };
    const m = P.matchBinInSources('5326101234567890', { binCache });
    assert.ok(m);
    assert.strictEqual(m.bank, 'Mizuho Bank');
    assert.strictEqual(m.network, 'mastercard');
});

test('buildPrompt: includes exact card number, expiry, holder, bank, and 90-degree top-down framing', () => {
    const res = P.buildPrompt({
        cardNumber: '4297 6901 7367 0094',
        expiry: '12/26',
        holderName: 'ANGEL BEVERLY JOHNSON',
        bankName: 'Rakuten',
        cardNetwork: 'visa',
        colorScheme: 'silver',
        cardType: 'CREDIT',
        cardLevel: 'CLASSIC',
    }, { seed: 0 });
    assert.ok(res.prompt.includes('Everyday candid top-down iPhone photo'));
    assert.ok(res.prompt.includes('"4297 6901 7367 0094"'));
    assert.ok(res.prompt.includes('"12/26"'));
    assert.ok(res.prompt.includes('"ANGEL BEVERLY JOHNSON"'));
    assert.ok(res.prompt.includes('"Rakuten"'));
    assert.ok(res.prompt.includes('"VISA"'));
    assert.ok(res.prompt.includes('do NOT place heavy scratches over the text'));
    assert.ok(res.prompt.includes('no AI gloss, no studio lighting, no overly sharp CGI hyperrealism, no watermarks.'));
});

test('buildPrompt: consecutive calls with different seeds produce distinct surfaces/lighting', () => {
    const card = { cardNumber: '4297 6901 7367 0094', expiry: '12/26', holderName: 'JOHN DOE', bankName: 'Chase', cardNetwork: 'visa' };
    const a = P.buildPrompt(card, { prevIndex: -1, seed: 0 });
    const b = P.buildPrompt(card, { prevIndex: a.surfaceIndex, seed: 1 });
    assert.notStrictEqual(a.surfaceIndex, b.surfaceIndex);
    assert.notStrictEqual(a.prompt, b.prompt);
});

test('buildPrompt: with skinImage preserves custom artwork from reference image', () => {
    const res = P.buildPrompt({
        cardNumber: '4297 6901 7367 0094',
        expiry: '12/26',
        holderName: 'JOHN DOE',
        bankName: 'Rakuten',
        cardNetwork: 'visa',
        skinImage: 'data:image/png;base64,xxx',
    }, { seed: 0 });
    assert.ok(res.prompt.includes('custom card background artwork'));
    assert.ok(res.prompt.includes('reference card image'));
    assert.ok(res.prompt.includes('"4297 6901 7367 0094"'));
});

test('buildPrompt: adapts expiry formatting to dateLayout A/B/C/D/E/F/G/H/I/J', () => {
    const base = { cardNumber: '4297 6901 7367 0094', expiry: '12/26', holderName: 'JOHN DOE', bankName: 'Rakuten', cardNetwork: 'visa' };
    assert.ok(P.buildPrompt({ ...base, dateLayout: 'A' }, { seed: 0 }).prompt.includes('stacked under "VALID THRU"'));
    assert.ok(P.buildPrompt({ ...base, dateLayout: 'B' }, { seed: 0 }).prompt.includes('inline next to "VALID THRU"'));
    assert.ok(P.buildPrompt({ ...base, dateLayout: 'C' }, { seed: 0 }).prompt.includes('VALID THRU ▸ 12/26'));
    assert.ok(P.buildPrompt({ ...base, dateLayout: 'D' }, { seed: 0 }).prompt.includes('EXPIRATION: END OF 12/26'));
    assert.ok(P.buildPrompt({ ...base, dateLayout: 'E' }, { seed: 0 }).prompt.includes('minimalist without a "VALID THRU" label'));
    assert.ok(P.buildPrompt({ ...base, dateLayout: 'F' }, { seed: 0 }).prompt.includes('beside the cardholder name'));
    assert.ok(P.buildPrompt({ ...base, dateLayout: 'G' }, { seed: 0 }).prompt.includes('directly below the cardholder name'));
    assert.ok(P.buildPrompt({ ...base, dateLayout: 'H' }, { seed: 0 }).prompt.includes('stacked under "GOOD THRU"'));
    assert.ok(P.buildPrompt({ ...base, dateLayout: 'I' }, { seed: 0 }).prompt.includes('inline next to "EXP. DATE"'));
    assert.ok(P.buildPrompt({ ...base, dateLayout: 'J' }, { seed: 0 }).prompt.includes('right-aligned with "VALID THRU"'));
});

test('buildPrompt: car scene generates candid car interior smartphone prompt with strict bottom-edge grip, dateLayout, handGender and skinTone', () => {
    const res = P.buildPrompt({
        cardNumber: '4297 6901 7367 0094',
        expiry: '12/26',
        holderName: 'JOHN DOE',
        bankName: 'Rakuten',
        cardNetwork: 'visa',
        dateLayout: 'C',
        sceneView: 'car',
        handGender: 'female',
        skinTone: 'brown',
    }, { seed: 0 });
    assert.ok(res.prompt.includes('Everyday candid iPhone photo taken inside a car interior'));
    assert.ok(res.prompt.includes('strictly by the very bottom edge or bottom corner only'));
    assert.ok(res.prompt.includes('fingers MUST NOT cover, touch, or obscure'));
    assert.ok(res.prompt.includes('do NOT over-scratch over the text'));
    assert.ok(res.prompt.includes("a woman's hand with medium-dark brown skin tone, neat natural nails"));
    assert.ok(res.prompt.includes('physical matte PVC membership card'));
    assert.ok(!res.prompt.toLowerCase().includes('credit card'));
    assert.ok(res.prompt.includes("'4297 6901 7367 0094'"));
    assert.ok(res.prompt.includes("'12/26' (formatted as \"VALID THRU ▸ 12/26\""));
    assert.ok(res.prompt.includes("'JOHN DOE'"));
    assert.ok(res.prompt.includes("bank branding 'Rakuten'"));
    assert.ok(res.prompt.includes("'VISA' logo"));
    assert.ok(res.prompt.includes('Authentic everyday iPhone snapshot with zero studio polish.'));

    const maleRes = P.buildPrompt({
        cardNumber: '4297 6901 7367 0094',
        expiry: '12/26',
        holderName: 'JOHN DOE',
        cardNetwork: 'visa',
        sceneView: 'car',
        handGender: 'male',
        skinTone: 'dark',
    }, { seed: 0 });
    assert.ok(maleRes.prompt.includes("a man's hand with deep dark brown skin tone, natural skin texture and subtle knuckles"));

    ['monitor', 'laptop', 'window', 'wallet', 'jeans', 'couch', 'counter'].forEach((scene) => {
        const sRes = P.buildPrompt({
            cardNumber: '4297 6901 7367 0094',
            expiry: '12/26',
            holderName: 'JOHN DOE',
            cardNetwork: 'visa',
            sceneView: scene,
        }, { seed: 0 });
        assert.ok(sRes.prompt.includes('Everyday candid iPhone photo'), `missing iPhone style for ${scene}`);
        assert.ok(sRes.prompt.includes('zero studio polish'), `missing anti-studio rule for ${scene}`);
        assert.ok(!sRes.prompt.toLowerCase().includes('credit card'), `should avoid trigger words for ${scene}`);
    });
});

test('buildSkinPrompt: creates blank CR80 texture prompt without numbers or chips', () => {
    const s = P.buildSkinPrompt({ bankName: 'Rakuten', colorScheme: 'silver' }, { seed: 0 });
    assert.ok(s.prompt.includes('1.586:1'));
    assert.ok(s.prompt.includes('no card numbers'));
    assert.ok(s.prompt.includes('no EMV chip'));
});

console.log(`\n${passed} passed${process.exitCode ? ' — with FAILURES' : ''}`);
