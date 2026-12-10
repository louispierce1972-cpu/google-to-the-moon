// Unit tests for TopNavCore (top-nav-core.js). Run: node top-nav-core.test.js
'use strict';
const assert = require('assert');
const T = require('./top-nav-core.js');

let passed = 0;
function test(name, fn) {
    try { fn(); passed++; console.log('  ok  ' + name); }
    catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; }
}

test('recordVisit increments counts per day and ignores disallowed views', () => {
    const allowed = new Set(['notes', 'new-cards', 'gen-creditcard', 'domain']);
    const d1 = new Date('2026-12-10T10:00:00');
    let u = T.recordVisit(null, 'notes', { now: d1, allowedViews: allowed });
    u = T.recordVisit(u, 'notes', { now: d1, allowedViews: allowed });
    u = T.recordVisit(u, 'new-cards', { now: d1, allowedViews: allowed });
    u = T.recordVisit(u, 'unknown-view', { now: d1, allowedViews: allowed });

    assert.strictEqual(u.days['2026-12-10'].notes, 2);
    assert.strictEqual(u.days['2026-12-10']['new-cards'], 1);
    assert.strictEqual(u.days['2026-12-10']['unknown-view'], undefined);
});

test('today mode puts today clicks strictly first (e.g. 15 parser today beats 30 notes yesterday) and caps at 5', () => {
    const now = new Date('2026-12-11T15:00:00');
    const usage = {
        days: {
            '2026-12-10': {
                notes: 30,
                prompts: 5,
                vault: 4,
            },
            '2026-12-11': {
                'new-cards': 15,
                domain: 3,
                checker: 2,
                'gen-creditcard': 1,
            },
        },
        lastAt: {
            notes: 100,
            prompts: 110,
            vault: 120,
            'new-cards': 200,
            domain: 210,
            checker: 220,
            'gen-creditcard': 230,
        },
    };
    const top = T.computeTopSections(usage, { now, mode: 'today' });
    assert.strictEqual(top.length, 5);
    assert.strictEqual(top[0].view, 'new-cards');
    assert.strictEqual(top[0].displayCount, 15);
    assert.strictEqual(top[1].view, 'domain');
    assert.strictEqual(top[2].view, 'checker');
    assert.strictEqual(top[3].view, 'gen-creditcard');
    assert.strictEqual(top[4].view, 'notes'); // backfills 5th slot from yesterday
    assert.strictEqual(top[4].displayCount, 0);
    assert.strictEqual(top[4].isToday, false);
});

test('7d mode ranks by 7-day total counts across days', () => {
    const now = new Date('2026-12-11T15:00:00');
    const usage = {
        days: {
            '2026-12-10': { notes: 20, domain: 2 },
            '2026-12-11': { 'new-cards': 15, notes: 2 },
        },
        lastAt: { notes: 300, 'new-cards': 200, domain: 100 },
    };
    const top = T.computeTopSections(usage, { now, mode: '7d' });
    assert.strictEqual(top[0].view, 'notes');
    assert.strictEqual(top[0].displayCount, 22);
    assert.strictEqual(top[1].view, 'new-cards');
    assert.strictEqual(top[1].displayCount, 15);
});

test('computeTopSections drops expired days outside window', () => {
    const usage = {
        days: {
            '2026-11-20': { checker: 50 }, // 20 days ago -> outside 14-day window
            '2026-12-09': { domain: 4 },
            '2026-12-10': { notes: 4 },
        },
        lastAt: { checker: 1, domain: 2, notes: 3 },
    };
    const top = T.computeTopSections(usage, { now: new Date('2026-12-10T12:00:00') });
    assert.deepStrictEqual(top.map(x => x.view), ['notes', 'domain']);
});

test('mergeUsage combines days immutably taking max per day and pruning old records', () => {
    const now = new Date('2026-12-10T12:00:00');
    const a = { days: { '2026-12-10': { notes: 2 }, '2026-10-01': { vault: 9 } }, lastAt: { notes: 10 } };
    const b = { days: { '2026-12-10': { notes: 5, domain: 1 } }, lastAt: { notes: 20, domain: 15 } };
    const m = T.mergeUsage(a, b, now);
    assert.strictEqual(m.days['2026-12-10'].notes, 5);
    assert.strictEqual(m.days['2026-12-10'].domain, 1);
    assert.strictEqual(m.days['2026-10-01'], undefined);
    assert.strictEqual(a.days['2026-12-10'].notes, 2);
});

test('resetUsage returns empty usage state and clears top sections', () => {
    const empty = T.resetUsage();
    assert.deepStrictEqual(empty.days, {});
    assert.deepStrictEqual(empty.lastAt, {});
    assert.deepStrictEqual(T.computeTopSections(empty, { now: new Date('2026-12-10T12:00:00') }), []);
});

test('ranking stability: clicks 1..20 stay in place; promotion requires >20 clicks and >20 lead', () => {
    const now = new Date('2026-12-10T12:00:00');
    const allowed = new Set(['checker', 'notes', 'domain', 'bin-db-view', 'google-format', 'vault']);
    let u = T.resetUsage();

    // Seed initial 5 views like user screenshot: Checker(5), Notes(5), Domain(4), BIN(2), Google Format(2)
    for (let i = 0; i < 5; i++) u = T.recordVisit(u, 'checker', { now, allowedViews: allowed });
    for (let i = 0; i < 5; i++) u = T.recordVisit(u, 'notes', { now, allowedViews: allowed });
    for (let i = 0; i < 4; i++) u = T.recordVisit(u, 'domain', { now, allowedViews: allowed });
    for (let i = 0; i < 2; i++) u = T.recordVisit(u, 'bin-db-view', { now, allowedViews: allowed });
    for (let i = 0; i < 2; i++) u = T.recordVisit(u, 'google-format', { now, allowedViews: allowed });

    // Click Google Format up to 20 -> count updates to 20, position stays at #5 (no constant jumping)
    for (let i = 0; i < 18; i++) u = T.recordVisit(u, 'google-format', { now, allowedViews: allowed });
    let top = T.computeTopSections(u, { now, allowedViews: allowed, mode: 'today' });
    assert.deepStrictEqual(
        top.map(x => [x.view, x.displayCount]),
        [['checker', 5], ['notes', 5], ['domain', 4], ['bin-db-view', 2], ['google-format', 20]]
    );

    // At 23 clicks (23 > 20 and 23 - 2 = 21 > 20), Google Format overtakes BIN(2) only (23 - 4 = 19 <= 20 vs Domain)
    for (let i = 0; i < 3; i++) u = T.recordVisit(u, 'google-format', { now, allowedViews: allowed });
    top = T.computeTopSections(u, { now, allowedViews: allowed, mode: 'today' });
    assert.deepStrictEqual(
        top.map(x => [x.view, x.displayCount]),
        [['checker', 5], ['notes', 5], ['domain', 4], ['google-format', 23], ['bin-db-view', 2]]
    );

    // Click Vault (6th section) 20 times -> stays outside Top 5; at 22 (22 - 2 = 20 <= 20) still stays out; at 23 enters #5
    for (let i = 0; i < 22; i++) u = T.recordVisit(u, 'vault', { now, allowedViews: allowed });
    top = T.computeTopSections(u, { now, allowedViews: allowed, mode: 'today' });
    assert.strictEqual(top.some(x => x.view === 'vault'), false);
    u = T.recordVisit(u, 'vault', { now, allowedViews: allowed });
    top = T.computeTopSections(u, { now, allowedViews: allowed, mode: 'today' });
    assert.strictEqual(top[4].view, 'vault');
    assert.strictEqual(top[4].displayCount, 23);
});

test('when #1 has 20 clicks, #2 only rises above #1 when lead is > 20 (i.e. at 41, not 40)', () => {
    const now = new Date('2026-12-10T12:00:00');
    const allowed = new Set(['checker', 'notes']);
    let u = T.resetUsage();
    for (let i = 0; i < 20; i++) u = T.recordVisit(u, 'checker', { now, allowedViews: allowed });
    for (let i = 0; i < 40; i++) u = T.recordVisit(u, 'notes', { now, allowedViews: allowed });

    let top = T.computeTopSections(u, { now, allowedViews: allowed, mode: 'today' });
    assert.deepStrictEqual(top.map(x => [x.view, x.displayCount]), [['checker', 20], ['notes', 40]]);

    u = T.recordVisit(u, 'notes', { now, allowedViews: allowed });
    top = T.computeTopSections(u, { now, allowedViews: allowed, mode: 'today' });
    assert.deepStrictEqual(top.map(x => [x.view, x.displayCount]), [['notes', 41], ['checker', 20]]);

    // Same stability applies in 7d mode
    const top7d = T.computeTopSections(u, { now, allowedViews: allowed, mode: '7d' });
    assert.deepStrictEqual(top7d.map(x => [x.view, x.displayCount]), [['notes', 41], ['checker', 20]]);
});

test('legacy stored usage without todayOrder preserves existing rank before applying 20-click hysteresis', () => {
    const now = new Date('2026-12-10T12:00:00');
    const allowed = new Set(['checker', 'notes', 'domain']);
    const legacy = {
        days: { '2026-12-10': { checker: 5, notes: 5, domain: 4 } },
        lastAt: { checker: 300, notes: 200, domain: 100 },
    };
    // Clicking Domain to 6 does NOT push it above Notes(5) or Checker(5)
    let u = T.recordVisit(legacy, 'domain', { now, allowedViews: allowed });
    u = T.recordVisit(u, 'domain', { now, allowedViews: allowed });
    const top = T.computeTopSections(u, { now, allowedViews: allowed, mode: 'today' });
    assert.deepStrictEqual(top.map(x => [x.view, x.displayCount]), [['checker', 5], ['notes', 5], ['domain', 6]]);
});

console.log(`\n${passed} passed${process.exitCode ? ' — with FAILURES' : ''}`);
