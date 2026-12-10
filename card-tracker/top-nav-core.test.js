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

test('computeTopSections ranks by daily recency-weighted frequency and caps at 5', () => {
    const now = new Date('2026-12-10T15:00:00');
    const usage = {
        days: {
            '2026-12-10': {
                notes: 5,
                'new-cards': 3,
                'gen-creditcard': 2,
                domain: 1,
                vault: 1,
                checker: 1,
            },
            '2026-12-09': {
                'new-cards': 2,
                prompts: 2,
            },
        },
        lastAt: {
            notes: 100,
            'new-cards': 200,
            'gen-creditcard': 300,
            prompts: 150,
            domain: 400,
            vault: 350,
            checker: 250,
        },
    };
    const top = T.computeTopSections(usage, { now });
    assert.strictEqual(top.length, 5);
    assert.strictEqual(top[0].view, 'notes');       // 5.0
    assert.strictEqual(top[1].view, 'new-cards');   // 3 + 2*0.85 = 4.7
    assert.strictEqual(top[2].view, 'gen-creditcard'); // 2.0
    assert.strictEqual(top[3].view, 'prompts');     // 2*0.85 = 1.7
    assert.strictEqual(top[4].view, 'domain');      // 1.0 (latest lastAt among 1.0 ties)
});

test('computeTopSections adapts as days pass and drops expired days outside window', () => {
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
