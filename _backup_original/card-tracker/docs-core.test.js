// Unit tests for docs-core.js. Run: node docs-core.test.js
'use strict';
const assert = require('assert');
const D = require('./docs-core.js');

let passed = 0;
function test(name, fn) {
    try { fn(); passed++; console.log('  ok  ' + name); }
    catch (e) { console.error('FAIL  ' + name + '\n' + e.stack); process.exitCode = 1; }
}

const SAMPLE = `11.
name: I-SHA-YAR BA-NATH
surname: YASHARAHLA
address: 647 BRIAR HILL LN APT C, RIVERDALE, GA 30274-1513
dob: 02/13/2004
557661123456789012|02|27|855
12.
name: JOHN
surname: DOE
address: 57 Main St, Austin, TX 73301
dob: 01/05/1990
5576611234567890
`;

test('splits records and drops card lines', () => {
    const recs = D.parseBulk(SAMPLE);
    assert.strictEqual(recs.length, 2);
    assert.ok(!JSON.stringify(recs).includes('557661'));
});

test('extracts all fields, zip 5 digits, apt split', () => {
    const r = D.parseBulk(SAMPLE)[0];
    assert.strictEqual(r.firstName, 'I-SHA-YAR BA-NATH');
    assert.strictEqual(r.lastName, 'YASHARAHLA');
    assert.strictEqual(r.street, '647 BRIAR HILL LN');
    assert.strictEqual(r.apartment, 'APT C');
    assert.strictEqual(r.city, 'RIVERDALE');
    assert.strictEqual(r.state, 'GA');
    assert.strictEqual(r.zip, '30274');
    assert.strictEqual(r.dob, '02/13/2004');
    assert.strictEqual(D.formatAddress(r), '647 BRIAR HILL LN APT C, RIVERDALE, GA 30274');
});

test('no apartment leaves empty', () => {
    assert.strictEqual(D.parseBulk(SAMPLE)[1].apartment, '');
});

test('splits by repeated name: without numbering', () => {
    const t = 'name: A\nsurname: B\ndob: 01/01/2000\nname: C\nsurname: D\ndob: 02/02/2001';
    assert.strictEqual(D.parseBulk(t).length, 2);
});

test('apt variants and separate comma unit', () => {
    assert.strictEqual(D.splitStreet('10 Elm St Unit 4B').apartment, 'Unit 4B');
    assert.strictEqual(D.splitStreet('10 Elm St #12').apartment, '#12');
    assert.strictEqual(D.splitStreet('10 Elm St, Suite 9').street, '10 Elm St');
});

test('age from dob', () => {
    const now = new Date(2026, 11, 2);
    assert.strictEqual(D.calcAge('02/13/2004', now), 22);
    assert.strictEqual(D.calcAge('12/02/2004', now), 22);
    assert.strictEqual(D.calcAge('12/03/2004', now), 21);
    assert.strictEqual(D.calcAge('garbage', now), null);
});

test('changeHouseNumber only changes leading number', () => {
    for (let i = 0; i < 200; i++) {
        const out = D.changeHouseNumber('647 BRIAR HILL LN');
        assert.ok(/^\d+ BRIAR HILL LN$/.test(out));
        assert.notStrictEqual(out, '647 BRIAR HILL LN');
    }
    assert.strictEqual(D.changeHouseNumber('NO NUMBER ST'), null);
});

test('highlight escapes html and marks match', () => {
    assert.strictEqual(D.highlight('A<B> JOHN', 'john'), 'A&lt;B&gt; <mark class="dc-hl">JOHN</mark>');
    assert.strictEqual(D.highlight('abc', ''), 'abc');
});

test('matches searches all fields', () => {
    const r = D.parseBulk(SAMPLE)[0];
    assert.ok(D.matches(r, 'riverdale'));
    assert.ok(D.matches(r, '30274'));
    assert.ok(D.matches(r, '02/13'));
    assert.ok(D.matches(r, 'apt c'));
    assert.ok(!D.matches(r, 'zzz'));
});

test('normalizeRecord upgrades legacy record', () => {
    const r = D.normalizeRecord({ id: '1', name: 'A', surname: 'B', address: '5 Oak Ave Apt 2, Miami, FL 33101', dob: '01.08.1977' });
    assert.strictEqual(r.street, '5 Oak Ave');
    assert.strictEqual(r.apartment, 'Apt 2');
    assert.strictEqual(r.zip, '33101');
});

test('inline surname label on the name line', () => {
    const r = D.parseBulk('name: EBONIE DESHAE surname: WATSON\naddress: 1742 W WALNUT ST APT B, TAMPA, FL 33607\ndob: 01.08.1977')[0];
    assert.strictEqual(r.firstName, 'EBONIE DESHAE');
    assert.strictEqual(r.lastName, 'WATSON');
    assert.strictEqual(D.fullName(r), 'EBONIE DESHAE WATSON');
    assert.strictEqual(r.zip, '33607');
});

test('normalizeRecord repairs polluted stored names', () => {
    const r = D.normalizeRecord({ id: '1', firstName: 'EBONIE DESHAE surname: WATSON', lastName: '', street: '1 A St', apartment: '', city: 'X', state: 'FL', zip: '33607', dob: '', name: 'EBONIE DESHAE surname: WATSON', surname: '' });
    assert.strictEqual(r.firstName, 'EBONIE DESHAE');
    assert.strictEqual(r.lastName, 'WATSON');
    assert.strictEqual(r.name, 'EBONIE DESHAE');
    assert.strictEqual(r.surname, 'WATSON');
});

test('counters default from legacy status and normalize is idempotent', () => {
    const a = D.normalizeRecord({ id: '1', firstName: 'A', lastName: 'B', street: '1 X St', status: 'verified' });
    assert.strictEqual(a.verifiedCount, 1);
    assert.strictEqual(a.suspendedCount, 0);
    assert.strictEqual(D.normalizeRecord(a), a);
});

test('bumpCounts clamps at zero and syncs status', () => {
    let r = { verifiedCount: 0, suspendedCount: 0, status: '' };
    r = D.bumpCount(r, 'verified', 1); r = D.bumpCount(r, 'verified', 1);
    assert.strictEqual(r.verifiedCount, 2); assert.strictEqual(r.status, 'verified');
    r = D.bumpCount(r, 'suspended', -1);
    assert.strictEqual(r.suspendedCount, 0);
    r = D.bumpCount(D.bumpCount(r, 'verified', -1), 'verified', -5);
    assert.strictEqual(r.verifiedCount, 0); assert.strictEqual(r.status, '');
});

test('sortRecords modes are stable and non-mutating', () => {
    const L = [
        { id: 'a', verifiedCount: 2, suspendedCount: 0 },
        { id: 'b', verifiedCount: 0, suspendedCount: 0 },
        { id: 'c', verifiedCount: 0, suspendedCount: 3 },
        { id: 'd', verifiedCount: 1, suspendedCount: 0 },
        { id: 'e', verifiedCount: 0, suspendedCount: 0 },
    ];
    const ids = m => D.sortRecords(L, m).map(r => r.id).join('');
    assert.strictEqual(ids('default'), 'abcde');
    assert.strictEqual(ids('least'), 'bedac');
    assert.strictEqual(ids('most'), 'cadbe');
    assert.strictEqual(ids('leastV'), 'bceda');
    assert.strictEqual(L.map(r => r.id).join(''), 'abcde');
});

test('labeledName format', () => {
    assert.strictEqual(D.labeledName({ firstName: 'EBONIE DESHAE', lastName: 'WATSON' }), 'name: EBONIE DESHAE surname: WATSON');
});

console.log(passed + ' tests passed');
