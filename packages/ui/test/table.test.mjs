import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sortRows, columnTotal, toCsv } from '../dist/DataTable.js';

const rows = [
  { id: 'a', name: 'Şeker A.Ş.', amount: 0.1, date: new Date('2026-12-05T09:00:00Z') },
  { id: 'b', name: 'Cam Ltd.', amount: 0.2, date: new Date('2026-11-30T09:00:00Z') },
  { id: 'c', name: 'Çay; "Rize"', amount: -1234.5, date: null },
  { id: 'd', name: 'Ilgaz', amount: null, date: new Date('2026-12-01T09:00:00Z') },
];
const cols = [
  { id: 'name', header: 'Cari', value: (r) => r.name },
  { id: 'amount', header: 'Tutar', type: 'money', value: (r) => r.amount, total: true },
  { id: 'date', header: 'Tarih', type: 'date', value: (r) => r.date },
];
const ids = (rs) => rs.map((r) => r.id).join('');

test('sorts text with Turkish collation, both directions', () => {
  assert.equal(ids(sortRows(rows, cols, { id: 'name', dir: 'asc' })), 'bcda');
  assert.equal(ids(sortRows(rows, cols, { id: 'name', dir: 'desc' })), 'adcb');
});

test('sorts numbers and dates; empty values stay last in both directions', () => {
  assert.equal(ids(sortRows(rows, cols, { id: 'amount', dir: 'asc' })), 'cabd');
  assert.equal(ids(sortRows(rows, cols, { id: 'amount', dir: 'desc' })), 'bacd');
  assert.equal(ids(sortRows(rows, cols, { id: 'date', dir: 'asc' })), 'bdac');
  assert.equal(ids(sortRows(rows, cols, { id: 'date', dir: 'desc' })), 'adbc');
});

test('no sort keeps the original order', () => {
  assert.equal(ids(sortRows(rows, cols, undefined)), 'abcd');
});

test('totals are summed in cents (0.1 + 0.2 = 0.3) and skip empty cells', () => {
  assert.equal(columnTotal(rows.slice(0, 2), cols[1]), 0.3);
  assert.equal(columnTotal(rows, cols[1]), -1234.2);
});

test('CSV for Turkish Excel: BOM, semicolons, tr numbers, quoted fields', () => {
  const csv = toCsv(cols, rows.slice(1, 3), { bom: true });
  assert.ok(csv.startsWith('﻿'));
  const lines = csv.slice(1).trimEnd().split('\r\n');
  assert.deepEqual(lines, ['Cari;Tutar;Tarih', `Cam Ltd.;0,2;${new Date('2026-11-30T09:00:00Z').toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' })}`, '"Çay; ""Rize""";-1.234,5;']);
});

test('DataTable selection: named checkboxes, mixed header, live bulk bar, one row tab stop', async () => {
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { DataTable } = await import('../dist/DataTable.js');
  const cols = [{ id: 'no', header: 'No', value: (r) => r.no }];
  const rows = [{ no: 'A-1' }, { no: 'A-2' }, { no: 'A-3' }];
  const html = renderToStaticMarkup(
    h(DataTable, { caption: 'T', columns: cols, rows, rowId: (r) => r.no, selectedIds: ['A-2', 'gone'], onSelectionChange: () => {}, bulkActions: h('button', null, 'Gönder') }),
  );
  assert.match(html, /aria-live="polite"[^>]*><span[^>]*>1 seçili<\/span><button>Gönder<\/button>/);
  assert.match(html, /aria-label="Tümünü seç"/);
  assert.match(html, /aria-label="Seç: A-2"[^>]*tabindex="-1"[^>]*checked=""/);
  assert.equal((html.match(/<tr tabindex="0"/g) ?? []).length, 1);
  assert.equal((html.match(/<tr tabindex="-1"/g) ?? []).length, 2);

  const plain = renderToStaticMarkup(h(DataTable, { caption: 'T', columns: cols, rows, rowId: (r) => r.no }));
  assert.doesNotMatch(plain, /tabindex|checkbox|aria-live/);
});

test('pageItems: first, last, neighbours and gaps', async () => {
  const { pageItems } = await import('../dist/Pagination.js');
  assert.deepEqual(pageItems(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageItems(1, 20), [1, 2, 3, 4, 5, '…', 20]);
  assert.deepEqual(pageItems(10, 20), [1, '…', 9, 10, 11, '…', 20]);
  assert.deepEqual(pageItems(20, 20), [1, '…', 16, 17, 18, 19, 20]);
  assert.deepEqual(pageItems(4, 8), [1, 2, 3, 4, 5, '…', 8]);
});

test('DataTable loading: aria-busy, placeholder rows, one status, no empty text or totals', async () => {
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { DataTable } = await import('../dist/DataTable.js');
  const { Skeleton } = await import('../dist/Skeleton.js');
  const cols = [{ id: 'a', header: 'A', value: (r) => r.a, type: 'money', total: true }];
  const html = renderToStaticMarkup(h(DataTable, { caption: 'T', columns: cols, rows: [{ a: 1 }], rowId: () => 'x', loading: true, loadingRows: 3 }));
  assert.match(html, /<table aria-busy="true"/);
  assert.equal((html.match(/<tr class="border-b border-border last:border-b-0">/g) ?? []).length, 3);
  assert.equal((html.match(/role="status"/g) ?? []).length, 1);
  assert.match(html, /Yükleniyor…/);
  assert.doesNotMatch(html, /Kayıt yok|<tfoot/);
  assert.match(renderToStaticMarkup(h(Skeleton, { lines: 3 })), /^<span aria-hidden="true"[^>]*>(<span[^>]*><\/span>){3}<\/span>$/);
  assert.doesNotMatch(renderToStaticMarkup(h(Skeleton)), /status/);
});

test('Skeleton: a given className replaces the default size (cn does not merge classes)', async () => {
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { Skeleton } = await import('../dist/Skeleton.js');
  const sized = renderToStaticMarkup(h(Skeleton, { className: 'h-8 w-40' }));
  assert.match(sized, /h-8 w-40/);
  assert.doesNotMatch(sized, /h-3\.5|w-full/);
  assert.match(renderToStaticMarkup(h(Skeleton)), /h-3\.5 w-full/);
});

test('decimal-string amounts: exact totals, numeric sort, CSV', () => {
  const big = [
    { id: 'x', amount: '9007199254740993.10' },
    { id: 'y', amount: '-0.05' },
    { id: 'z', amount: '10.5' },
    { id: 'w', amount: '9.75' },
  ];
  const col = { id: 'amount', header: 'Tutar', type: 'money', value: (r) => r.amount, total: true };
  assert.equal(columnTotal(big, col), '9007199254741013.30');
  assert.equal(columnTotal([{ id: 'n', amount: 0.1 }, { id: 's', amount: '0.2' }], col), '0.30');
  assert.equal(ids(sortRows(big, [col], { id: 'amount', dir: 'asc' })), 'ywzx');
  const csv = toCsv([col], big.slice(0, 2), { bom: false });
  assert.equal(csv, 'Tutar\r\n9.007.199.254.740.993,1\r\n-0,05\r\n');
});
