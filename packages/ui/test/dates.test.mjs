import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseDateInput, formatIsoDate, dateRangePreset, addMonths, addDays, isoToDate } from '../dist/dates.js';
import { DatePicker } from '../dist/DatePicker.js';
import { DateRangePicker } from '../dist/DateRangePicker.js';
import { FormField } from '../dist/FormField.js';

test('parseDateInput: Turkish order, separators, compact digits, two-digit years, real days only', () => {
  for (const t of ['05.12.2026', '5.12.2026', '5/12/26', '05-12-2026', '05122026', '051226', ' 5 12 2026 ']) assert.equal(parseDateInput(t), '2026-12-05', t);
  assert.equal(parseDateInput('29.02.2028'), '2028-02-29');
  for (const t of ['31.04.2026', '29.02.2027', '2026', '', 'yarın', '1.2', '05.12.226']) assert.equal(parseDateInput(t), null, t);
  assert.equal(parseDateInput('12/05/2026', 'en-US'), '2026-12-05');
  assert.equal(parseDateInput('2026-12-05', 'sv-SE'), '2026-12-05');
});

test('ISO helpers: format by locale, month arithmetic clamps, presets', () => {
  assert.equal(formatIsoDate('2026-12-05'), '05.12.2026');
  assert.equal(formatIsoDate('2026-12-05', 'en-US'), '12/05/2026');
  assert.equal(formatIsoDate('nope'), '');
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2026-03-15', -3), '2025-12-15');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(isoToDate('2026-02-30'), null);
  const t = '2026-12-05';
  assert.deepEqual(dateRangePreset('thisMonth', t), { from: '2026-12-01', to: '2026-12-31' });
  assert.deepEqual(dateRangePreset('lastMonth', t), { from: '2026-11-01', to: '2026-11-30' });
  assert.deepEqual(dateRangePreset('thisQuarter', t), { from: '2026-10-01', to: '2026-12-31' });
  assert.deepEqual(dateRangePreset('lastQuarter', '2026-02-10'), { from: '2025-10-01', to: '2025-12-31' });
  assert.deepEqual(dateRangePreset('lastMonth', '2026-03-10'), { from: '2026-02-01', to: '2026-02-28' });
  assert.deepEqual(dateRangePreset('lastYear', t), { from: '2025-01-01', to: '2025-12-31' });
});

test('DatePicker and DateRangePicker: formatted value, form value, labels and fieldset', () => {
  const html = renderToStaticMarkup(h(FormField, { label: 'Vade', required: true }, h(DatePicker, { defaultValue: '2026-12-05', name: 'due' })));
  assert.match(html, /value="05\.12\.2026"/);
  assert.match(html, /inputMode="numeric"|inputmode="numeric"/i);
  assert.match(html, /placeholder="GG\.AA\.YYYY"/);
  assert.match(html, /aria-label="Takvimi aç" aria-haspopup="dialog" aria-expanded="false"/);
  assert.match(html, /<input type="hidden" name="due" value="2026-12-05"\/>/);
  const range = renderToStaticMarkup(h(DateRangePicker, { legend: 'Dönem', value: { from: null, to: null }, onValueChange: () => {} }));
  assert.match(range, /<fieldset[^>]*><legend[^>]*>Dönem<\/legend>/);
  assert.match(range, />Başlangıç<\/label>[\s\S]*>Bitiş<\/label>/);
  assert.equal((range.match(/aria-pressed="false"/g) ?? []).length, 4);
});
