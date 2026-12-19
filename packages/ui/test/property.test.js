// Property-based tests (fast-check): random inputs against invariants of the formatters,
// date parsing, decimal sums and CSV export. A failure prints the smallest input that breaks it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { formatMoney, searchKey } from '../dist/format.js';
import { parseDateInput, formatIsoDate, addDays, toIso, isoToDate } from '../dist/dates.js';
import { addDecimals, compareDecimals } from '../dist/decimal.js';
import { toCsv } from '../dist/DataTable.js';

const RUNS = { numRuns: 500 };
const isoDate = fc.date({ min: new Date('1900-01-01T00:00:00Z'), max: new Date('2199-12-31T00:00:00Z'), noInvalidDate: true })
  .map((d) => toIso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()));
const cents = fc.bigInt({ min: -(10n ** 15n), max: 10n ** 15n });
const decimal = (c) => {
  const neg = c < 0n;
  const abs = (neg ? -c : c).toString().padStart(3, '0');
  return `${neg ? '-' : ''}${abs.slice(0, -2)}.${abs.slice(-2)}`;
};

test('dates: every ISO day formats and parses back to itself (tr-TR, en-US)', () => {
  fc.assert(fc.property(isoDate, (iso) => {
    assert.equal(parseDateInput(formatIsoDate(iso)), iso);
    assert.equal(parseDateInput(formatIsoDate(iso, 'en-US'), 'en-US'), iso);
  }), RUNS);
});

test('dates: addDays is reversible and moves by whole days', () => {
  fc.assert(fc.property(isoDate, fc.integer({ min: -4000, max: 4000 }), (iso, n) => {
    const moved = addDays(iso, n);
    assert.equal(addDays(moved, -n), iso);
    assert.equal((isoToDate(moved).getTime() - isoToDate(iso).getTime()) / 86_400_000, n);
  }), RUNS);
});

test('dates: parseDateInput never throws and returns a real day or null', () => {
  fc.assert(fc.property(fc.string({ maxLength: 20 }), (text) => {
    const iso = parseDateInput(text);
    if (iso !== null) assert.equal(toIso(...iso.split('-').map(Number)), iso);
  }), RUNS);
});

test('decimals: sums of decimal strings are exact and order-independent', () => {
  fc.assert(fc.property(fc.array(cents, { maxLength: 30 }), (list) => {
    const exact = decimal(list.reduce((a, b) => a + b, 0n));
    const sum = addDecimals(list.map(decimal));
    assert.equal(compareDecimals(sum, exact), 0);
    assert.equal(compareDecimals(addDecimals(list.map(decimal).reverse()), exact), 0);
  }), RUNS);
});

test('money: negatives are the positive amount with U+2212, never parentheses', () => {
  fc.assert(fc.property(cents.filter((c) => c > 0n), (c) => {
    const pos = formatMoney(decimal(c));
    const neg = formatMoney(decimal(-c));
    assert.equal(neg, `\u2212${pos}`);
    assert.doesNotMatch(neg, /[()]/);
  }), RUNS);
});

test('search: searchKey is idempotent and ignores Turkish case', () => {
  const turkish = fc.string({ unit: fc.constantFrom(...'abcçdefgğhıijklmnoöprsştuüvyzABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ 0123456789'.split('')), maxLength: 30 });
  fc.assert(fc.property(turkish, (s) => {
    const k = searchKey(s);
    assert.equal(searchKey(k), k);
    assert.equal(searchKey(s.toLocaleUpperCase('tr-TR')), k);
    assert.equal(searchKey(s.toLocaleLowerCase('tr-TR')), k);
  }), RUNS);
});

test('CSV: one line per row, and no cell can start a spreadsheet formula', () => {
  const columns = [{ id: 'name', header: 'Ad', value: (r) => r.name }];
  fc.assert(fc.property(fc.array(fc.string({ maxLength: 12 }).filter((s) => !/[\r\n]/.test(s)), { maxLength: 10 }), (names) => {
    const csv = toCsv(columns, names.map((name) => ({ name })), { bom: false });
    const lines = csv.split(/\r?\n/).filter((l, i, a) => i < a.length - 1 || l !== '');
    assert.equal(lines.length, names.length + 1);
    for (const line of lines.slice(1)) assert.doesNotMatch(line.replace(/^"/, ''), /^[=+\-@\t\r]/);
  }), RUNS);
});
