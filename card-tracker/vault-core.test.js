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
    assert.strictEqual(colon[1].service, 'proxy.net:8080');
    assert.strictEqual(colon[1].login, 'u2');
    assert.strictEqual(colon[1].password, 'p2');
});

test('parseVaultPaste parses chaotic token order and labeled blocks', () => {
    const chaotic = [
        'secretPass1 | john@doe.com | https://github.com | work',
        'alex_99; pass999; sms.ru; extra note',
        'url: https://portal.io',
        'email: admin@portal.io',
        'password: p@ss!',
        '',
        'login: user2',
        'pass: qwerty',
    ].join('\n');
    const items = V.parseVaultPaste(chaotic);
    assert.strictEqual(items.length, 4);
    assert.deepStrictEqual(items[0], { service: 'https://github.com', login: 'john@doe.com', password: 'secretPass1', note: 'work' });
    assert.deepStrictEqual(items[1], { service: 'sms.ru', login: 'alex_99', password: 'pass999', note: 'extra note' });
    assert.deepStrictEqual(items[2], { service: 'https://portal.io', login: 'admin@portal.io', password: 'p@ss!', note: '' });
    assert.deepStrictEqual(items[3], { service: '', login: 'user2', password: 'qwerty', note: '' });
});

test('moveVaultRows moves rows without duplicating them', () => {
    const rows = [
        { id: '1', catId: 'proxy', service: 'a.com' },
        { id: '2', catId: 'sms', service: 'b.com' },
    ];
    const moved = V.moveVaultRows(rows, ['1'], 'services');
    assert.strictEqual(moved.length, 2);
    assert.strictEqual(moved[0].catId, 'services');
    assert.strictEqual(moved[1].catId, 'sms');
    assert.strictEqual(rows[0].catId, 'proxy');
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

test('selectRange selects inclusive slice in either direction', () => {
    const ids = ['a', 'b', 'c', 'd', 'e'];
    assert.deepStrictEqual(V.selectRange(ids, 'b', 'd', []), ['b', 'c', 'd']);
    assert.deepStrictEqual(V.selectRange(ids, 'd', 'b', ['x']), ['x', 'd', 'c', 'b'].sort().length === 4 ? ['x', 'b', 'c', 'd'] : []);
});

console.log(`\n${passed} passed${process.exitCode ? ' — with FAILURES' : ''}`);
