// Unit tests for DomainCore (domain-core.js). Run: node domain-core.test.js
'use strict';
const assert = require('assert');
const D = require('./domain-core.js');

let passed = 0;
function test(name, fn) {
    try { fn(); passed++; console.log('  ok  ' + name); }
    catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; }
}

test('defaults to Japan (JP) with Hokkaido addresses and normalizes aliases', () => {
    assert.strictEqual(D.DEFAULT_COUNTRY, 'JP');
    assert.strictEqual(D.normalizeCountryCode(''), 'JP');
    assert.strictEqual(D.normalizeCountryCode('invalid-xx'), 'JP');
    assert.strictEqual(D.normalizeCountryCode('usa'), 'US');
    assert.strictEqual(D.normalizeCountryCode('uk'), 'GB');
    assert.strictEqual(D.normalizeCountryCode('uzb'), 'UZ');
    assert.strictEqual(D.normalizeCountryCode('kgz'), 'KG');

    const jp = D.generateProfile('JP');
    assert.strictEqual(jp.countryCode, 'JP');
    assert.strictEqual(jp.pref, 'Hokkaido');
    assert.strictEqual(jp.regionLabel, 'Prefecture');
    assert.ok(/^\d{3}-\d{4}$/.test(jp.postal));
});

test('supports all 51 countries with >=10 Google addresses and valid generated profiles', () => {
    const countries = D.getCountries();
    assert.ok(countries.length >= 50, `Expected >=50 countries, got ${countries.length}`);

    const codes = new Set(countries.map(c => c.code));
    ['JP', 'US', 'GB', 'CA', 'DE', 'AU', 'UZ', 'KG', 'KZ', 'UA', 'TR', 'AE', 'SG', 'KR', 'BR', 'MX'].forEach(code => {
        assert.ok(codes.has(code), `Missing required country code ${code}`);
    });

    countries.forEach(c => {
        assert.ok(c.addressCount >= 10, `${c.code} has only ${c.addressCount} addresses`);
        for (let i = 0; i < 20; i++) {
            const p = D.generateProfile(c.code);
            assert.strictEqual(p.countryCode, c.code);
            assert.ok(p.bizName.length > 2, `${c.code} empty bizName`);
            const bizWords = p.bizName.toLowerCase().split(/\s+/).filter(w => w.length > 1);
            assert.strictEqual(new Set(bizWords).size, bizWords.length, `${c.code} duplicate word in bizName: ${p.bizName}`);
            assert.ok(/^[a-z0-9]+$/.test(p.domain), `${c.code} invalid domain slug: ${p.domain}`);
            assert.ok(p.street.length > 3, `${c.code} empty street`);
            assert.ok(p.building.length > 1, `${c.code} empty building/line2`);
            assert.ok(p.city.length > 1, `${c.code} empty city`);
            assert.ok(p.pref.length > 1, `${c.code} empty region`);
            assert.ok(p.postal.length >= 3, `${c.code} empty postal`);
            assert.ok(/^\d{7,12}$/.test(p.phone), `${c.code} invalid phone ${p.phone}`);
            assert.ok(p.firstName.length >= 2 && p.lastName.length >= 2, `${c.code} invalid name`);
            assert.strictEqual(p.username, 'admin');
        }
    });
});

test('US, UZ, and KG generate authentic localized addresses, phones, and names', () => {
    const us = D.generateProfile('US');
    assert.strictEqual(us.countryCode, 'US');
    assert.strictEqual(us.regionLabel, 'State');
    assert.ok(/^\d{5}$/.test(us.postal));
    assert.ok(/^\d{10}$/.test(us.phone));
    assert.notStrictEqual(us.phone.slice(3, 6), '555');
    assert.ok(typeof us.fullAddress === 'string' && /,\s*[A-Z]{2}\s+\d{5}$/.test(us.fullAddress), `Expected US fullAddress with state code, got: ${us.fullAddress}`);

    const uz = D.generateProfile('UZ');
    assert.strictEqual(uz.countryCode, 'UZ');
    assert.strictEqual(uz.dial, '998');
    assert.ok(/^\d{6}$/.test(uz.postal));
    assert.ok(/^\d{9}$/.test(uz.phone));
    assert.ok(uz.fullAddress && uz.fullAddress.includes(uz.street));

    const kg = D.generateProfile('KG');
    assert.strictEqual(kg.countryCode, 'KG');
    assert.strictEqual(kg.dial, '996');
    assert.ok(/^\d{6}$/.test(kg.postal));
    assert.ok(/^\d{9}$/.test(kg.phone));
    assert.ok(kg.fullAddress && kg.fullAddress.includes(kg.street));
});

test('US pool emphasizes iconic Florida, Los Angeles/CA, NY, Chicago, Texas & major hubs', () => {
    const part1 = require('./domain-data-1.js');
    const usAddrs = part1.US.addresses;
    assert.ok(usAddrs.length >= 60, `Expected >=60 US addresses, got ${usAddrs.length}`);
    const flCount = usAddrs.filter(a => a.region === 'Florida' && a.stateCode === 'FL').length;
    const caCount = usAddrs.filter(a => a.region === 'California' && a.stateCode === 'CA').length;
    const laCount = usAddrs.filter(a => a.city === 'Los Angeles').length;
    const nyCount = usAddrs.filter(a => a.region === 'New York' && a.stateCode === 'NY').length;
    assert.ok(flCount >= 12, `Expected >=12 Florida addresses, got ${flCount}`);
    assert.ok(caCount >= 12 && laCount >= 6, `Expected >=12 CA and >=6 LA addresses, got ${caCount}/${laCount}`);
    assert.ok(nyCount >= 8, `Expected >=8 NY addresses, got ${nyCount}`);
    assert.ok(!usAddrs.some(a => a.street === '200 Clarendon Street'), 'Old ambiguous 200 Clarendon Street should be replaced');
    usAddrs.forEach(a => {
        assert.ok(/^[A-Z]{2}$/.test(a.stateCode || ''), `Missing valid stateCode on ${a.street}`);
        assert.ok(/^\d{5}$/.test(a.postal), `Invalid ZIP on ${a.street}`);
        assert.ok(/^\d{3}$/.test(a.area), `Invalid area code on ${a.street}`);
    });
});

test('searchCountries ranks exact ISO codes and Russian/English names accurately', () => {
    assert.strictEqual(D.searchCountries('us')[0].code, 'US');
    assert.strictEqual(D.searchCountries('UZ')[0].code, 'UZ');
    assert.strictEqual(D.searchCountries('kg')[0].code, 'KG');
    assert.strictEqual(D.searchCountries('Узбекистан')[0].code, 'UZ');
    assert.strictEqual(D.searchCountries('Кыргызстан')[0].code, 'KG');
    assert.strictEqual(D.searchCountries('США')[0].code, 'US');
});

test('generateNames generates 9 unique country-appropriate first/last pairs', () => {
    ['JP', 'US', 'UZ', 'KG'].forEach(code => {
        const list = D.generateNames(code, 9);
        assert.strictEqual(list.length, 9);
        const keys = new Set(list.map(n => `${n.first} ${n.last}`));
        assert.strictEqual(keys.size, 9);
    });
});

test('formatProfileCopyText formats country, full address, and dynamic region label', () => {
    const p = D.generateProfile('US');
    const txt = D.formatProfileCopyText(p);
    assert.ok(txt.includes('Country: US (United States)'));
    assert.ok(txt.includes(`Full Address: ${p.fullAddress}`));
    assert.ok(txt.includes(`State: ${p.pref}`));
    assert.ok(txt.includes(`Postal Code: ${p.postal}`));
});

console.log(`\n${passed} passed${process.exitCode ? ' — with FAILURES' : ''}`);
