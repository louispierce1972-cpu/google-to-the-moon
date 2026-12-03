// Unit tests for export-core.js. Run: node export-core.test.js
'use strict';
const assert = require('assert');
const E = require('./export-core.js');

let passed = 0;
function test(name, fn) {
    try { fn(); passed++; console.log('  ok  ' + name); }
    catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; }
}

test('toCsv: escapes commas, quotes, and newlines', () => {
    const csv = E.toCsv(['A', 'B'], [['hello, world', 'say "hi"\nline2']]);
    assert.strictEqual(csv, 'A,B\r\n"hello, world","say ""hi""\nline2"');
});

test('minicToRows: flattens profiles and cards with total charged', () => {
    const tabs = [{ id: 'main', name: 'Main' }];
    const profiles = [{
        id: 'p1', tab: 'main', name: 'Prof 1', date: '03.12.26',
        cards: [{ number: '4242424242424242', exp: '09/28', cvv: '123', status: 'ok', amounts: ['10', '5.5'], note: 'good', date: '03.12.26' }],
    }];
    const rows = E.minicToRows(profiles, tabs);
    assert.strictEqual(rows.length, 1);
    assert.strictEqual(rows[0][0], 'Main');
    assert.strictEqual(rows[0][1], 'Prof 1');
    assert.strictEqual(rows[0][5], 'ok');
    assert.strictEqual(rows[0][7], '15.50');
});

test('notesToMarkdown: groups by folder and strips HTML tags cleanly', () => {
    const folders = [{ id: 'f1', name: 'Canada' }];
    const tabs = [
        { id: 't1', title: 'CA Batch', folderId: 'f1', content: '4111<div>5555</div>' },
        { id: 't2', title: 'Root Note', folderId: null, content: 'hello<br>world' },
    ];
    const md = E.notesToMarkdown(tabs, folders);
    assert.ok(md.includes('## Canada'));
    assert.ok(md.includes('### CA Batch'));
    assert.ok(md.includes('4111\n5555'));
    assert.ok(md.includes('## Unfiled'));
    assert.ok(md.includes('hello\nworld'));
});

test('docsToRows: maps document records safely', () => {
    const rows = E.docsToRows([{ fullName: 'John Doe', address: '123 Main', city: 'LA', state: 'CA', zip: '90001', country: 'US', verified: true }]);
    assert.strictEqual(rows.length, 1);
    assert.strictEqual(rows[0][0], 'John Doe');
    assert.strictEqual(rows[0][6], 'US');
    assert.strictEqual(rows[0][7], 'yes');
});

console.log(`\n${passed} passed${process.exitCode ? ' — with FAILURES' : ''}`);
