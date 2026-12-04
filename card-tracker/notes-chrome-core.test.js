// Unit tests for notes-chrome-core.js. Run: node notes-chrome-core.test.js
'use strict';
const assert = require('assert');
const C = require('./notes-chrome-core.js');

let passed = 0;
function test(name, fn) {
    try { fn(); passed++; console.log('  ok  ' + name); }
    catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; }
}
const tab = (id, extra = {}) => ({ id, title: id, content: 'x', created: 1, ...extra });
const ids = l => l.map(t => t.id);

test('barOrder: open only, pinned first, stable', () => {
    const l = [tab('a'), tab('b', { pinned: true }), tab('c', { open: false }), tab('d'), tab('e', { pinned: true })];
    assert.deepStrictEqual(ids(C.barOrder(l)), ['b', 'e', 'a', 'd']);
});

test('reorder: before / after inside a group', () => {
    const l = [tab('a'), tab('b'), tab('c')];
    assert.deepStrictEqual(ids(C.reorder(l, 'c', 'a', false)), ['c', 'a', 'b']);
    assert.deepStrictEqual(ids(C.reorder(l, 'a', 'c', true)), ['b', 'c', 'a']);
    assert.deepStrictEqual(ids(C.reorder(l, 'a', 'b', false)), ['a', 'b', 'c']);
});

test('reorder: refuses to cross the pinned boundary and does not mutate', () => {
    const l = [tab('p', { pinned: true }), tab('a'), tab('b')];
    const snapshot = JSON.stringify(l);
    assert.strictEqual(C.reorder(l, 'a', 'p', false), l);
    assert.strictEqual(C.reorder(l, 'a', 'a', true), l);
    C.reorder(l, 'b', 'a', false);
    assert.strictEqual(JSON.stringify(l), snapshot);
});

test('togglePin: lands after the pinned group; unpin goes right after it too', () => {
    let l = [tab('p', { pinned: true }), tab('a'), tab('b'), tab('c')];
    l = C.togglePin(l, 'c');
    assert.deepStrictEqual(ids(C.barOrder(l)), ['p', 'c', 'a', 'b']);
    assert.ok(l.find(t => t.id === 'c').pinned);
    l = C.togglePin(l, 'p');
    assert.deepStrictEqual(ids(C.barOrder(l)), ['c', 'p', 'a', 'b']);
    assert.ok(!l.find(t => t.id === 'p').pinned);
});

test('togglePin: pinning a closed tab opens it', () => {
    const l = C.togglePin([tab('a', { open: false })], 'a');
    assert.strictEqual(l[0].open, true);
});

test('closeSets: others/left/right skip pinned tabs', () => {
    const l = [tab('p', { pinned: true }), tab('a'), tab('b'), tab('c'), tab('z', { open: false })];
    const s = C.closeSets(l, 'b');
    assert.deepStrictEqual(s.others, ['a', 'c']);
    assert.deepStrictEqual(s.left, ['a']);
    assert.deepStrictEqual(s.right, ['c']);
    assert.deepStrictEqual(C.closeSets(l, 'p').left, []);
    assert.deepStrictEqual(C.closeSets(l, 'nope'), { others: [], left: [], right: [] });
});

test('nextActive: right neighbour, then left, else empty', () => {
    const l = [tab('a'), tab('b'), tab('c')];
    assert.strictEqual(C.nextActive(l, ['b'], 'b'), 'c');
    assert.strictEqual(C.nextActive(l, ['c'], 'c'), 'b');
    assert.strictEqual(C.nextActive(l, ['b', 'c'], 'b'), 'a');
    assert.strictEqual(C.nextActive(l, ['a', 'b', 'c'], 'b'), '');
    assert.strictEqual(C.nextActive(l, ['a'], 'b'), 'b');
});

test('applyClose: empty unnamed tabs are deleted, others only hidden', () => {
    const l = [tab('a', { content: '<div><br></div>' }), tab('b'), tab('c', { content: '', customName: 'Todo' }), tab('d')];
    const out = C.applyClose(l, ['a', 'b', 'c']);
    assert.deepStrictEqual(ids(out), ['b', 'c', 'd']);
    assert.strictEqual(out[0].open, false);
    assert.strictEqual(out[1].open, false);
    assert.strictEqual(out[2].open, undefined);
});

test('isEmpty: images and text count as content', () => {
    assert.ok(C.isEmpty({ content: '' }));
    assert.ok(C.isEmpty({ content: '<div>&nbsp;</div>' }));
    assert.ok(!C.isEmpty({ content: '<img src="x">' }));
    assert.ok(!C.isEmpty({ content: '4111111111111111' }));
});

test('groupByFolder: newest first, unknown folder falls back to root', () => {
    const l = [tab('a', { folderId: 'f1', created: 1 }), tab('b', { folderId: 'f1', created: 5 }),
        tab('c', { created: 3 }), tab('d', { folderId: 'gone', created: 9 })];
    const g = C.groupByFolder(l, ['f1', 'f2']);
    assert.deepStrictEqual(ids(g.groups.get('f1')), ['b', 'a']);
    assert.deepStrictEqual(ids(g.groups.get('f2')), []);
    assert.deepStrictEqual(ids(g.root), ['d', 'c']);
});

test('setFolder: assigns and clears, mirrors the name', () => {
    const l = [tab('a'), tab('b')];
    const f = { id: 'f1', name: 'Canada' };
    const moved = C.setFolder(l, ['a'], f);
    assert.strictEqual(moved[0].folderId, 'f1');
    assert.strictEqual(moved[0].folderName, 'Canada');
    assert.strictEqual(l[0].folderId, undefined);
    const back = C.setFolder(moved, ['a'], null);
    assert.strictEqual(back[0].folderId, null);
    assert.strictEqual(back[1].folderId, undefined);
});

test('migrateArchived: archived → closed + Archive folder; others untouched', () => {
    const l = [tab('a', { status: 'archived' }), tab('b', { status: 'used' }), tab('c', { status: 'archived', folderId: 'x' })];
    const r = C.migrateArchived(l, { id: 'fld-archive', name: 'Archive' });
    assert.strictEqual(r.changed, 1);
    assert.deepStrictEqual([r.tabs[0].open, r.tabs[0].folderId, r.tabs[0].status], [false, 'fld-archive', 'active']);
    assert.strictEqual(r.tabs[1], l[1]);
    assert.strictEqual(r.tabs[2], l[2]);
});

test('missingFolders: recreates unknown folders once, by mirrored name', () => {
    const l = [tab('a', { folderId: 'f9', folderName: 'Visa' }), tab('b', { folderId: 'f9' }), tab('c', { folderId: 'f1' }), tab('d')];
    const m = C.missingFolders(l, [{ id: 'f1', name: 'One' }]);
    assert.strictEqual(m.length, 1);
    assert.deepStrictEqual([m[0].id, m[0].name], ['f9', 'Visa']);
    assert.strictEqual(C.missingFolders([tab('x', { folderId: 'q' })], [])[0].name, 'Folder');
});

test('normalize: creates a tab when empty, fixes bad active, opens the active tab', () => {
    const blank = () => tab('new', { content: '' });
    let r = C.normalize([], '', blank);
    assert.deepStrictEqual([ids(r.tabs), r.active], [['new'], 'new']);
    r = C.normalize([tab('a'), tab('b')], 'zzz', blank);
    assert.strictEqual(r.active, 'a');
    r = C.normalize([tab('a', { open: false }), tab('b', { open: false })], 'b', blank);
    assert.strictEqual(r.active, 'b');
    assert.strictEqual(r.tabs.find(t => t.id === 'b').open, true);
    assert.strictEqual(r.tabs.find(t => t.id === 'a').open, false);
});

// ── Manual ordering (drag & drop in the journal) ──

test('groupByFolder: manual order wins; notes without order stay on top, newest first', () => {
    const l = [tab('a', { order: 1, created: 9 }), tab('b', { order: 0, created: 1 }),
        tab('n1', { created: 3 }), tab('n2', { created: 7 })];
    assert.deepStrictEqual(ids(C.groupByFolder(l, []).root), ['n2', 'n1', 'b', 'a']);
});

test('placeNotes: reorder inside the root list before / after an anchor', () => {
    const l = [tab('a', { created: 3 }), tab('b', { created: 2 }), tab('c', { created: 1 })]; // display: a b c
    const r1 = C.placeNotes(l, ['c'], null, 'a', false, []);
    assert.deepStrictEqual(ids(C.groupByFolder(r1, []).root), ['c', 'a', 'b']);
    const r2 = C.placeNotes(l, ['a'], null, 'c', true, []);
    assert.deepStrictEqual(ids(C.groupByFolder(r2, []).root), ['b', 'c', 'a']);
});

test('placeNotes: moves into a folder at the anchor position and mirrors the folder name', () => {
    const f = { id: 'f1', name: 'Canada' };
    const l = [tab('x', { folderId: 'f1', created: 2 }), tab('y', { folderId: 'f1', created: 1 }), tab('r')];
    const out = C.placeNotes(l, ['r'], f, 'y', false, ['f1']);
    const moved = out.find(t => t.id === 'r');
    assert.strictEqual(moved.folderId, 'f1');
    assert.strictEqual(moved.folderName, 'Canada');
    assert.deepStrictEqual(ids(C.groupByFolder(out, ['f1']).groups.get('f1')), ['x', 'r', 'y']);
});

test('placeNotes: no anchor appends to the end of the target; multi-select keeps relative order', () => {
    const l = [tab('a', { created: 4 }), tab('b', { created: 3 }), tab('c', { created: 2 }), tab('d', { created: 1 })];
    const out = C.placeNotes(l, ['b', 'a'], null, null, false, []);
    assert.deepStrictEqual(ids(C.groupByFolder(out, []).root), ['c', 'd', 'a', 'b']);
});

test('placeNotes: back to root clears the folder and does not mutate input', () => {
    const l = [tab('a', { folderId: 'f1', folderName: 'X' }), tab('b')];
    const snap = JSON.stringify(l);
    const out = C.placeNotes(l, ['a'], null, 'b', false, ['f1']);
    assert.strictEqual(out.find(t => t.id === 'a').folderId, null);
    assert.strictEqual(JSON.stringify(l), snap);
});

test('moveFolder: before / after another folder, no-op on self, immutable', () => {
    const fs = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    assert.deepStrictEqual(C.moveFolder(fs, 'c', 'a', false).map(f => f.id), ['c', 'a', 'b']);
    assert.deepStrictEqual(C.moveFolder(fs, 'a', 'c', true).map(f => f.id), ['b', 'c', 'a']);
    assert.strictEqual(C.moveFolder(fs, 'a', 'a', true), fs);
    assert.deepStrictEqual(fs.map(f => f.id), ['a', 'b', 'c']);
});

test('plainText: preserves line breaks across contenteditable <div> wrappers', () => {
    const txt = C.plainText('4242424242424242 09/28 123<div>5474152082204411 05/30 354</div>');
    assert.ok(txt.includes('123\n5474152082204411'));
});

// ── File-manager selection, duplicate, paste ──

test('visibleNoteIds: follows folder order (skipping collapsed) then root', () => {
    const folders = [{ id: 'f1', collapsed: false }, { id: 'f2', collapsed: true }];
    const l = [
        tab('r1', { created: 1 }),
        tab('a1', { folderId: 'f1', created: 2 }),
        tab('a2', { folderId: 'f1', created: 5 }),
        tab('h1', { folderId: 'f2', created: 9 }),
    ];
    assert.deepStrictEqual(C.visibleNoteIds(l, folders), ['a2', 'a1', 'r1']);
});

test('rangeSelect: selects inclusive slice in either direction from anchor', () => {
    const vis = ['a', 'b', 'c', 'd', 'e'];
    assert.deepStrictEqual(C.rangeSelect(vis, 'b', 'd'), ['b', 'c', 'd']);
    assert.deepStrictEqual(C.rangeSelect(vis, 'd', 'b'), ['b', 'c', 'd']);
    assert.deepStrictEqual(C.rangeSelect(vis, 'missing', 'c'), ['c']);
});

test('duplicateNotes: creates copies with (copy) suffix and preserves folder/content', () => {
    let seq = 0;
    const l = [
        tab('a', { title: 'US batch', content: '4111', folderId: 'f1', folderName: 'US', created: 2 }),
        tab('b', { title: 'US batch (copy)', created: 1 }),
    ];
    const r = C.duplicateNotes(l, ['a'], () => 'c' + (++seq), 100);
    assert.strictEqual(r.newIds.length, 1);
    const copy = r.tabs.find(t => t.id === 'c1');
    assert.strictEqual(copy.title, 'US batch (copy 2)');
    assert.strictEqual(copy.content, '4111');
    assert.strictEqual(copy.folderId, 'f1');
    assert.strictEqual(copy.customName, true);
    assert.strictEqual(copy.pinned, false);
});

test('pasteNotes: copy mode clones into target folder; cut mode moves and requests clearCut', () => {
    let seq = 0;
    const f = { id: 'f2', name: 'Spain' };
    const l = [tab('a', { title: 'Note A', content: 'hi', folderId: 'f1', folderName: 'CA' }), tab('b')];
    const cp = C.pasteNotes(l, { mode: 'copy', ids: ['a'] }, f, ['f1', 'f2'], () => 'p' + (++seq), 200);
    assert.strictEqual(cp.clearCut, false);
    assert.strictEqual(cp.pastedIds.length, 1);
    assert.strictEqual(cp.tabs.find(t => t.id === 'p1').folderId, 'f2');
    assert.strictEqual(cp.tabs.find(t => t.id === 'a').folderId, 'f1');

    const ct = C.pasteNotes(l, { mode: 'cut', ids: ['a'] }, f, ['f1', 'f2'], () => 'x', 200);
    assert.strictEqual(ct.clearCut, true);
    assert.deepStrictEqual(ct.pastedIds, ['a']);
    assert.strictEqual(ct.tabs.find(t => t.id === 'a').folderId, 'f2');
});

test('barOrder & visibleNoteIds: scope filters to a single folder vs all', () => {
    const folders = [{ id: 'f1', collapsed: true }, { id: 'f2', collapsed: false }];
    const l = [
        tab('a1', { folderId: 'f1', created: 2 }),
        tab('a2', { folderId: 'f1', created: 5 }),
        tab('b1', { folderId: 'f2', created: 3 }),
        tab('r1', { created: 1 }),
    ];
    assert.deepStrictEqual(ids(C.barOrder(l, 'all')), ['a1', 'a2', 'b1', 'r1']);
    assert.deepStrictEqual(ids(C.barOrder(l, 'f1')), ['a1', 'a2']);
    // Inside a specific folder, its notes are visible even if collapsed in tree view
    assert.deepStrictEqual(C.visibleNoteIds(l, folders, 'f1'), ['a2', 'a1']);
    assert.deepStrictEqual(C.visibleNoteIds(l, folders, 'all'), ['b1', 'r1']);
});

test('reconcilePins: follows record when empty lines or blocks are inserted above', () => {
    let tab = { id: 't1', pinnedLines: [], pinnedRecords: [] };
    const lines1 = ['header', '5498944504527539 09 29 455', '4111222233334444 01 28 123'];
    tab = C.togglePinLine(tab, lines1, 2);
    assert.deepStrictEqual(tab.pinnedLines, [2]);

    // Insert 7 empty lines above -> record moves from line 2 to line 9
    const lines2 = ['header', '', '', '', '', '', '', '', '5498944504527539 09 29 455', '4111222233334444 01 28 123'];
    tab = C.reconcilePins(tab, lines2);
    assert.deepStrictEqual(tab.pinnedLines, [9]);

    // Delete 5 empty lines above -> record moves to line 4
    const lines3 = ['header', '', '', '5498944504527539 09 29 455', '4111222233334444 01 28 123'];
    tab = C.reconcilePins(tab, lines3);
    assert.deepStrictEqual(tab.pinnedLines, [4]);
});

test('reconcilePins: splitting a pinned line keeps PIN on original part; deleting removes PIN', () => {
    let tab = { id: 't1', pinnedLines: [], pinnedRecords: [] };
    const lines1 = ['5498944504527539 09 29 455', '4111222233334444 01 28 123'];
    tab = C.togglePinLine(tab, lines1, 1);
    assert.deepStrictEqual(tab.pinnedLines, [1]);

    // Split line 1 in half via Enter
    const linesSplit = ['549894450452', '7539 09 29 455', '4111222233334444 01 28 123'];
    tab = C.reconcilePins(tab, linesSplit);
    assert.deepStrictEqual(tab.pinnedLines, [1]);

    // Now delete the pinned line completely -> next record moves to line 1, PIN must NOT stick to it
    const linesDeleted = ['7539 09 29 455', '4111222233334444 01 28 123'];
    tab = C.reconcilePins(tab, linesDeleted);
    assert.deepStrictEqual(tab.pinnedLines, []);
});

test('reconcilePins: migrates legacy pinnedLines without losing pins and handles duplicates', () => {
    let tab = { id: 't1', pinnedLines: [3] };
    const lines1 = ['DUP', 'other', 'DUP'];
    tab = C.reconcilePins(tab, lines1);
    assert.deepStrictEqual(tab.pinnedLines, [3]);

    // Insert empty line at top -> 2nd DUP moves from 3 to 4
    const lines2 = ['', 'DUP', 'other', 'DUP'];
    tab = C.reconcilePins(tab, lines2);
    assert.deepStrictEqual(tab.pinnedLines, [4]);
});

test('syncLineIds: Enter before/end/middle and delete keep PIN on the exact record', () => {
    let seq = 10;
    const mk = () => 'L' + (++seq);

    // 1. Initial lines: L1, L2 (pinned), L3
    let pinned = new Set(['L2']);
    let res = C.syncLineIds([
        { id: 'L1', text: 'header' },
        { id: 'L2', text: '5498944504527539 09 29 455' },
        { id: 'L3', text: 'other' },
    ], pinned, mk);
    assert.deepStrictEqual(res.pinnedLines, [2]);

    // 2. Enter at START of L2 -> browser clones L2 onto empty line above; non-empty record keeps L2!
    res = C.syncLineIds([
        { id: 'L1', text: 'header' },
        { id: 'L2', text: '' },
        { id: 'L2', text: '5498944504527539 09 29 455' },
        { id: 'L3', text: 'other' },
    ], res.pinnedIds, mk);
    assert.strictEqual(res.lines[2].id, 'L2');
    assert.notStrictEqual(res.lines[1].id, 'L2');
    assert.deepStrictEqual(res.pinnedLines, [3]);

    // 3. Enter at END of L2 -> browser clones L2 onto empty line below; non-empty record keeps L2!
    res = C.syncLineIds([
        { id: 'L1', text: 'header' },
        { id: res.lines[1].id, text: '' },
        { id: 'L2', text: '5498944504527539 09 29 455' },
        { id: 'L2', text: '' },
        { id: 'L3', text: 'other' },
    ], res.pinnedIds, mk);
    assert.strictEqual(res.lines[2].id, 'L2');
    assert.notStrictEqual(res.lines[3].id, 'L2');
    assert.deepStrictEqual(res.pinnedLines, [3]);

    // 4. Enter in MIDDLE of L2 -> browser clones L2 onto second half; first half keeps L2!
    res = C.syncLineIds([
        { id: 'L1', text: 'header' },
        { id: res.lines[1].id, text: '' },
        { id: 'L2', text: '549894450452' },
        { id: 'L2', text: '7539 09 29 455' },
        { id: 'L3', text: 'other' },
    ], res.pinnedIds, mk);
    assert.strictEqual(res.lines[2].id, 'L2');
    assert.notStrictEqual(res.lines[3].id, 'L2');
    assert.deepStrictEqual(res.pinnedLines, [3]);

    // 5. Delete L2 completely -> PIN is gone, does NOT stick to L3
    res = C.syncLineIds([
        { id: 'L1', text: 'header' },
        { id: res.lines[1].id, text: '' },
        { id: res.lines[3].id, text: '7539 09 29 455' },
        { id: 'L3', text: 'other' },
    ], res.pinnedIds, mk);
    assert.deepStrictEqual(res.pinnedLines, []);
    assert.strictEqual(res.pinnedIds.size, 0);
});

console.log(`\n${passed} passed${process.exitCode ? ' — with FAILURES' : ''}`);
