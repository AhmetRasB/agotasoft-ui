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
  assert.equal((html.match(/<tr data-row="\d+" tabindex="0"/g) ?? []).length, 1);
  assert.equal((html.match(/<tr data-row="\d+" tabindex="-1"/g) ?? []).length, 2);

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

test('filterRows: every word, shown or raw text, Turkish case and accents ignored', async () => {
  const { filterRows } = await import('../dist/DataTable.js');
  const rs = [
    { id: 'a', name: 'İSTANBUL Gıda', amount: 1234.56, date: new Date('2026-12-05T09:00:00Z') },
    { id: 'b', name: 'Ilgaz Turizm', amount: -50, date: null },
    { id: 'c', name: 'Çınar Yapı', amount: '12345678901234567.89', date: null },
  ];
  const cs = [
    { id: 'name', header: 'Cari', value: (r) => r.name },
    { id: 'amount', header: 'Tutar', type: 'money', value: (r) => r.amount },
    { id: 'date', header: 'Tarih', type: 'date', value: (r) => r.date },
  ];
  const f = (q) => ids(filterRows(rs, cs, q));
  assert.equal(f(''), 'abc');
  assert.equal(f('   '), 'abc');
  assert.equal(f('istanbul'), 'a');
  assert.equal(f('ıstanbul'), 'a');
  assert.equal(f('gida istanbul'), 'a');
  assert.equal(f('istanbul turizm'), '');
  assert.equal(f('cinar'), 'c');
  assert.equal(f('1.234,56'), 'a');
  assert.equal(f('1234,56'), 'a');
  assert.equal(f('05.12.2026'), 'a');
  assert.equal(f('678901234567,89'), 'c');
  assert.equal(ids(filterRows(rs, cs.map((c) => (c.id === 'name' ? { ...c, searchable: false } : c)), 'ilgaz')), '');
});

test('DataTable search: matching rows, totals over matches, no-match text', async () => {
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { DataTable } = await import('../dist/DataTable.js');
  const props = { caption: 'T', columns: cols, rows, rowId: (r) => r.id };
  const html = renderToStaticMarkup(h(DataTable, { ...props, search: 'cam' }));
  assert.match(html, /Cam Ltd\./);
  assert.doesNotMatch(html, /Şeker/);
  assert.match(html, /<tfoot>.*₺0,20/);
  const none = renderToStaticMarkup(h(DataTable, { ...props, search: 'yok böyle' }));
  assert.match(none, /Eşleşen kayıt yok/);
  assert.doesNotMatch(none, /<tfoot/);
});

test('DataTable maxHeight and stickyFirstColumn: inner scroller, sticky footer and first column', async () => {
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { DataTable } = await import('../dist/DataTable.js');
  const html = renderToStaticMarkup(
    h(DataTable, { caption: 'T', columns: cols, rows, rowId: (r) => r.id, maxHeight: 320, stickyFirstColumn: true, selectedIds: [], onSelectionChange: () => {} }),
  );
  assert.match(html, /^<div class="[^"]*flex flex-col overflow-hidden[^"]*" style="max-height:320px"><div aria-live="polite"[^>]*><\/div><div class="min-h-0 flex-1 overflow-auto"><table/);
  assert.match(html, /<tfoot class="sticky bottom-0 z-10">/);
  assert.match(html, /<th scope="col" class="[^"]*sticky[^"]*" style="left:0;width:calc\(2 \* var\(--cell-px\) \+ 1rem\)/);
  assert.match(html, /<td class="[^"]*sticky z-\[1\] bg-inherit[^"]*" style="left:calc\(2 \* var\(--cell-px\) \+ 1rem\)">Şeker A\.Ş\.<\/td>/);

  const plain = renderToStaticMarkup(h(DataTable, { caption: 'T', columns: cols, rows, rowId: (r) => r.id }));
  assert.doesNotMatch(plain, /sticky (?!top-0)|style=|shadow-/);
});

test('grid keys: arrows, Ctrl/⌘ edges, Home/End, pages, clamping', async () => {
  const { nextCell, clampCell, rangeOf, inRange, rangeSize } = await import('../dist/grid.js');
  const size = { rows: 50, cols: 5, page: 10 };
  const at = { row: 3, col: 2 };
  assert.deepEqual(nextCell(at, { key: 'ArrowDown' }, size), { row: 4, col: 2 });
  assert.deepEqual(nextCell({ row: 0, col: 0 }, { key: 'ArrowUp' }, size), { row: 0, col: 0 });
  assert.deepEqual(nextCell(at, { key: 'ArrowRight', metaKey: true }, size), { row: 3, col: 4 });
  assert.deepEqual(nextCell(at, { key: 'ArrowDown', ctrlKey: true }, size), { row: 49, col: 2 });
  assert.deepEqual(nextCell(at, { key: 'Home' }, size), { row: 3, col: 0 });
  assert.deepEqual(nextCell(at, { key: 'End', ctrlKey: true }, size), { row: 49, col: 4 });
  assert.deepEqual(nextCell(at, { key: 'PageDown' }, size), { row: 13, col: 2 });
  assert.deepEqual(nextCell(at, { key: 'PageUp' }, size), { row: 0, col: 2 });
  assert.equal(nextCell(at, { key: 'a' }, size), null);
  assert.equal(nextCell(at, { key: 'ArrowDown' }, { rows: 0, cols: 5 }), null);
  assert.deepEqual(clampCell({ row: 40, col: 9 }, 10, 3), { row: 9, col: 2 });
  assert.equal(clampCell(at, 0, 3), null);
  const r = rangeOf({ row: 5, col: 3 }, { row: 2, col: 1 });
  assert.deepEqual(r, { top: 2, bottom: 5, left: 1, right: 3 });
  assert.equal(rangeSize(r), 12);
  assert.ok(inRange(r, 4, 2) && !inRange(r, 6, 2) && !inRange(null, 0, 0));
});

test('toTsv for Excel: plain numbers with decimal comma, dates as shown, formula guard, quoting', async () => {
  const { toTsv, rangeTotal } = await import('../dist/DataTable.js');
  const rs = [
    { t: '=HYPERLINK("x")', a: -1234.5, d: new Date('2026-12-05T09:00:00Z'), q: 'iki\tsekme' },
    { t: 'Normal', a: '12345678901234567.89', d: null, q: '-' },
  ];
  const cs = [
    { id: 't', header: 'T', value: (r) => r.t },
    { id: 'a', header: 'A', type: 'money', value: (r) => r.a },
    { id: 'd', header: 'D', type: 'date', value: (r) => r.d },
    { id: 'q', header: 'Q', value: (r) => r.q },
  ];
  const date = new Date('2026-12-05T09:00:00Z').toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  assert.equal(toTsv(cs, rs), `"'=HYPERLINK(""x"")"\t-1234,5\t${date}\t"iki\tsekme"\r\nNormal\t12345678901234567,89\t\t'-`);
  assert.equal(toTsv(cs.slice(1, 2), rs.slice(0, 1), 'en-US'), '-1234.5');
  assert.deepEqual(rangeTotal(cs, rs, { top: 0, bottom: 1, left: 0, right: 3 }), { type: 'money', value: '12345678901233333.39' });
  assert.equal(rangeTotal(cs, rs, { top: 0, bottom: 1, left: 2, right: 3 }), null);
});

test('DataTable cells: ARIA grid with an active cell, selected range, status region; rows are not tab stops', async () => {
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { DataTable } = await import('../dist/DataTable.js');
  const html = renderToStaticMarkup(h(DataTable, { caption: 'T', columns: cols, rows, rowId: (r) => r.id, cells: true, onRowClick: () => {} }));
  assert.match(html, /<table[^>]*role="grid"[^>]*aria-multiselectable="true"[^>]*tabindex="0"[^>]*aria-activedescendant="([^"]+)"/);
  const id = html.match(/aria-activedescendant="([^"]+)"/)[1];
  assert.match(html, new RegExp(`<td id="${id}" aria-selected="true"`));
  assert.equal((html.match(/aria-selected="false"/g) ?? []).length, rows.length * cols.length - 1);
  assert.doesNotMatch(html, /<tr[^>]*tabindex/);
  assert.match(html, /<\/table><div aria-live="polite"><\/div><\/div>$/);
  const empty = renderToStaticMarkup(h(DataTable, { caption: 'T', columns: cols, rows: [], rowId: (r) => r.id, cells: true }));
  assert.doesNotMatch(empty, /tabindex|aria-activedescendant/);
});

test('windowSlots: spacers around the window, the focused row kept at its place', async () => {
  const { windowSlots } = await import('../dist/grid.js');
  assert.deepEqual(windowSlots(0, 3, 3), [0, 1, 2]);
  assert.deepEqual(windowSlots(10, 13, 100), [{ key: 'a', rows: 10 }, 10, 11, 12, { key: 'd', rows: 87 }]);
  assert.deepEqual(windowSlots(10, 12, 100, 99), [{ key: 'a', rows: 10 }, 10, 11, { key: 'c', rows: 87 }, 99]);
  assert.deepEqual(windowSlots(10, 12, 100, 0), [0, { key: 'b', rows: 9 }, 10, 11, { key: 'd', rows: 88 }]);
  assert.deepEqual(windowSlots(10, 12, 100, 4), [{ key: 'a', rows: 4 }, 4, { key: 'b', rows: 5 }, 10, 11, { key: 'd', rows: 88 }]);
  assert.deepEqual(windowSlots(10, 12, 100, 11), [{ key: 'a', rows: 10 }, 10, 11, { key: 'd', rows: 88 }]);
});

test('DataTable windowing: only a window of rows, spacers, row count and indexes; totals over all rows', async () => {
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { DataTable } = await import('../dist/DataTable.js');
  const many = Array.from({ length: 1000 }, (_, i) => ({ id: `r${i}`, name: `Satır ${i}`, amount: 1, date: null }));
  const props = { caption: 'T', columns: cols, rows: many, rowId: (r) => r.id, maxHeight: 400 };
  const html = renderToStaticMarkup(h(DataTable, props));
  const drawn = (html.match(/<tr data-row=/g) ?? []).length;
  assert.ok(drawn > 10 && drawn < 60, `drew ${drawn} rows`);
  assert.match(html, /aria-rowcount="1002"/);
  assert.match(html, /<tr data-row="0" aria-rowindex="2"/);
  assert.match(html, /<tr aria-hidden="true" style="height:\d+px"><td colSpan="3" class="p-0"><\/td><\/tr><\/tbody>/i);
  assert.match(html, /<tfoot.*₺1\.000,00/);
  const few = renderToStaticMarkup(h(DataTable, { ...props, virtualizeFrom: 5000 }));
  assert.equal((few.match(/<tr data-row=/g) ?? []).length, 1000);
  assert.doesNotMatch(few, /aria-rowcount|aria-rowindex|aria-hidden="true" style/);
  const noScroll = renderToStaticMarkup(h(DataTable, { ...props, maxHeight: undefined }));
  assert.equal((noScroll.match(/<tr data-row=/g) ?? []).length, 1000);
});

test('DataTable pinned rows: label spans leading columns, values formatted per column, not sorted or summed', async () => {
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { DataTable } = await import('../dist/DataTable.js');
  const props = {
    caption: 'T', columns: cols, rows, rowId: (r) => r.id,
    pinnedTop: [{ id: 'opening', label: 'Açılış bakiyesi', values: { amount: '100.00' } }],
    pinnedBottom: [{ id: 'server', label: 'Toplam (sunucu)', values: { amount: '12345678901234567.89', date: new Date('2026-12-31T09:00:00Z') } }],
  };
  const html = renderToStaticMarkup(h(DataTable, props));
  assert.match(html, /<thead[^>]*><tr[^>]*>.*?<\/tr><tr data-pinned="opening"[^>]*><td class="[^"]*text-left[^"]*">Açılış bakiyesi<\/td><td[^>]*>₺100,00<\/td><td[^>]*><\/td><\/tr><\/thead>/);
  assert.match(html, /<tfoot><tr class="[^"]*">.*?<\/tr><tr data-pinned="server"[^>]*><td[^>]*>Toplam \(sunucu\)<\/td><td[^>]*>₺12\.345\.678\.901\.234\.567,89<\/td><td[^>]*>31\.12\.2026<\/td><\/tr><\/tfoot>/);
  // with a totals row the server rows come after it; a label wider than one column spans
  const both = renderToStaticMarkup(h(DataTable, { ...props, columns: [cols[0], cols[2], cols[1]], pinnedBottom: [{ id: 'k', label: 'Kapanış', values: { amount: 5 } }] }));
  assert.match(both, /<tfoot><tr class="[^"]*">.*?<\/tr><tr data-pinned="k"[^>]*><td colSpan="2"[^>]*>Kapanış<\/td><td[^>]*>₺5,00<\/td><\/tr><\/tfoot>/i);
  // no rows: pinned rows still show (a statement with only opening and closing balance)
  const empty = renderToStaticMarkup(h(DataTable, { ...props, rows: [] }));
  assert.match(empty, /data-pinned="opening".*Kayıt yok.*data-pinned="server"/);
  // loading hides them
  assert.doesNotMatch(renderToStaticMarkup(h(DataTable, { ...props, loading: true })), /data-pinned/);
  // windowing counts them in the row indexes
  const many = Array.from({ length: 500 }, (_, i) => ({ id: `r${i}`, name: `S${i}`, amount: 1, date: null }));
  const win = renderToStaticMarkup(h(DataTable, { ...props, rows: many, maxHeight: 300 }));
  assert.match(win, /aria-rowcount="504"/);
  assert.match(win, /data-pinned="opening" aria-rowindex="2"/);
  assert.match(win, /<tr data-row="0" aria-rowindex="3"/);
  assert.match(win, /data-pinned="server" aria-rowindex="504"/);
});

test('DataTable controlled sort: shown from `sort`, manualSort keeps server order, null is unsorted', async () => {
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { DataTable } = await import('../dist/DataTable.js');
  const sortable = cols.map((c) => ({ ...c, sortable: true }));
  const props = { caption: 'T', columns: sortable, rows, rowId: (r) => r.id, onSortChange: () => {} };
  const order = (html) => [...html.matchAll(/<tr data-row="\d+"[^>]*><td[^>]*>([^<]+)/g)].map((m) => m[1][0]).join('');
  const desc = renderToStaticMarkup(h(DataTable, { ...props, sort: { id: 'amount', dir: 'desc' } }));
  assert.match(desc, /<th scope="col" aria-sort="descending"[^>]*><button[^>]*>Tutar/);
  assert.equal(order(desc), 'CŞÇI');
  const server = renderToStaticMarkup(h(DataTable, { ...props, sort: { id: 'amount', dir: 'desc' }, manualSort: true }));
  assert.match(server, /aria-sort="descending"/);
  assert.equal(order(server), 'ŞCÇI');
  const none = renderToStaticMarkup(h(DataTable, { ...props, sort: null, defaultSort: { id: 'name', dir: 'asc' } }));
  assert.doesNotMatch(none, /aria-sort/);
  assert.equal(order(none), 'ŞCÇI');
});

test('DataTable root props, column width and money currency', async () => {
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { DataTable, formatCell } = await import('../dist/DataTable.js');
  const usd = [{ ...cols[0], width: 240 }, { ...cols[1], currency: 'USD' }];
  const html = renderToStaticMarkup(h(DataTable, { caption: 'T', columns: usd, rows, rowId: (r) => r.id, 'data-testid': 'statement-grid', id: 'g', maxHeight: 200, style: { minHeight: 80 } }));
  assert.match(html, /^<div data-testid="statement-grid" id="g" style="min-height:80px;max-height:200px" class="rounded-card /);
  assert.match(html, /<th scope="col" class="[^"]*" style="width:240px;min-width:240px">Cari<\/th>/);
  assert.match(html, /\$0,10/);
  assert.match(html, /<tfoot.*−\$1\.234,20/);
  assert.equal(formatCell('money', 5, 'tr-TR', 'EUR'), '€5,00');
});

test('DataTable summary: label, figures formatted by type, danger tone; hidden while loading; root stops scrolling', async () => {
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { DataTable } = await import('../dist/DataTable.js');
  const summary = {
    label: 'Ara toplam (4 cari)',
    items: [
      { label: 'Vadesi geçen', value: '352270.00', type: 'money', tone: 'danger' },
      { label: 'Net bakiye', value: -1234.2, type: 'money' },
      { label: 'Adet', value: 1200 },
      { label: 'Not', value: h('em', null, 'ön') },
    ],
  };
  const props = { caption: 'T', columns: cols, rows, rowId: (r) => r.id, summary };
  const html = renderToStaticMarkup(h(DataTable, props));
  assert.match(html, /^<div class="rounded-card border border-border bg-card">/);
  assert.match(html, /<div class="overflow-auto rounded-t-\[inherit\]"><table/);
  assert.match(html, /<\/table><\/div><div class="[^"]*sticky bottom-0[^"]*"><span class="text-muted-foreground">Ara toplam \(4 cari\)<\/span><dl/);
  assert.match(html, /<dt class="text-muted-foreground">Vadesi geçen:<\/dt><dd class="[^"]*text-danger-fg">₺352\.270,00<\/dd>/);
  assert.match(html, /<dd class="font-semibold tabular-nums">−₺1\.234,20<\/dd>/);
  assert.match(html, /<dd class="font-semibold tabular-nums">1\.200<\/dd>/);
  assert.match(html, /<dd class="font-semibold tabular-nums"><em>ön<\/em><\/dd>/);
  const loading = renderToStaticMarkup(h(DataTable, { ...props, loading: true }));
  assert.doesNotMatch(loading, /Ara toplam/);
  const desk = renderToStaticMarkup(h(DataTable, { ...props, maxHeight: 300 }));
  assert.match(desk, /<\/table><\/div><div class="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-border bg-muted px-\(--cell-px\) py-2 text-body"><span/);
  const plain = renderToStaticMarkup(h(DataTable, { caption: 'T', columns: cols, rows, rowId: (r) => r.id }));
  assert.match(plain, /^<div class="rounded-card border border-border bg-card overflow-auto"><table/);
});
