// Unit tests for VaultCore (vault-core.js). Run: node vault-core.test.js
'use strict';
const assert = require('assert');
const V = require('./vault-core.js');

let passed = 0;
function test(name, fn) {
    try { fn(); passed++; console.log('  ok  ' + name); }
    catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; }
}

test('normalizeUrl detects domains and URLs and ignores plain labels', () => {
    assert.strictEqual(V.normalizeUrl('google.com'), 'https://google.com');
    assert.strictEqual(V.normalizeUrl('https://sub.site.io/login'), 'https://sub.site.io/login');
    assert.strictEqual(V.normalizeUrl('My Proxy'), null);
    assert.strictEqual(V.normalizeUrl(''), null);
});

test('parseVaultPaste parses pipe and colon formats including multi-line', () => {
    const pipe = V.parseVaultPaste('sms-activate.org | user@mail.com | s3cr3t | backup note');
    assert.strictEqual(pipe.length, 1);
    assert.deepStrictEqual(pipe[0], {
        service: 'sms-activate.org',
        login: 'user@mail.com',
        password: 's3cr3t',
        note: 'backup note',
    });

    const colon = V.parseVaultPaste('mylogin:mypass123\nproxy.net:8080:u2:p2');
    assert.strictEqual(colon.length, 2);
    assert.deepStrictEqual(colon[0], { service: '', login: 'mylogin', password: 'mypass123', note: '' });
    assert.strictEqual(colon[1].service, 'proxy.net');
    assert.strictEqual(colon[1].login, '8080');
});

test('filterVaultRows filters by category tab and search query', () => {
    const rows = [
        { id: '1', catId: 'proxy', service: 'brightdata.com', login: 'brd1', note: 'US' },
        { id: '2', catId: 'sms', service: '5sim.net', login: 'alex', note: 'JP' },
    ];
    assert.strictEqual(V.filterVaultRows(rows, { catId: 'all', query: '' }).length, 2);
    assert.strictEqual(V.filterVaultRows(rows, { catId: 'sms', query: '' }).length, 1);
    assert.strictEqual(V.filterVaultRows(rows, { catId: 'all', query: 'alex jp' }).length, 1);
    assert.strictEqual(V.filterVaultRows(rows, { catId: 'proxy', query: 'alex' }).length, 0);
});

console.log(`\n${passed} passed${process.exitCode ? ' — with FAILURES' : ''}`);
