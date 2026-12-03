// Unit tests for export-core.js. Run: node export-core.test.js
'use strict';
const assert = require('assert');
const E = require('./export-core.js');

let passed = 0;
function test(name, fn) {
    try { fn(); passed++; console.log('  ok  ' + name); }
    catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; }
}

test('minicToTxt: formats profiles, cards, status, amounts, and notes', () => {
    const tabs = [{ id: 'main', name: 'Main' }];
    const profiles = [{
        id: 'p1', tab: 'main', name: 'Prof 1', date: '03.12.26',
        cards: [{ number: '4242424242424242', exp: '09/28', cvv: '123', status: 'ok', amounts: ['10', '5.5'], note: 'good' }],
    }];
    const txt = E.minicToTxt(profiles, tabs);
    assert.ok(txt.includes('[Main] Prof 1 (03.12.26)'));
    assert.ok(txt.includes('4242424242424242 09/28 123 [OK] | $10, $5.5 - good'));
});

test('notesToTxt: includes folder tag and strips HTML tags cleanly', () => {
    const folders = [{ id: 'f1', name: 'Canada' }];
    const tabs = [
        { id: 't1', title: 'CA Batch', folderId: 'f1', content: '4111<div>5555</div>' },
        { id: 't2', title: 'Root Note', folderId: null, content: 'hello<br>world' },
    ];
    const txt = E.notesToTxt(tabs, folders);
    assert.ok(txt.includes('=== [Canada] CA Batch ==='));
    assert.ok(txt.includes('4111\n5555'));
    assert.ok(txt.includes('=== Root Note ==='));
    assert.ok(txt.includes('hello\nworld'));
});

test('docsToTxt & projectToTxt: formats documents and full project text', () => {
    const docs = [{ fullName: 'John Doe', address: '123 Main', city: 'LA', state: 'CA', zip: '90001', country: 'US' }];
    assert.ok(E.docsToTxt(docs).includes('John Doe'));
    const all = E.projectToTxt({ docs, workspace: [{ name: 'Acc1', card: '4111', amount: '15' }] });
    assert.ok(all.includes('# WORKSPACE'));
    assert.ok(all.includes('# DOCUMENTS'));
});

console.log(`\n${passed} passed${process.exitCode ? ' — with FAILURES' : ''}`);
