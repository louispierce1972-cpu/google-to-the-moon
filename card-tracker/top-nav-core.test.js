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

console.log(`\n${passed} passed${process.exitCode ? ' — with FAILURES' : ''}`);
