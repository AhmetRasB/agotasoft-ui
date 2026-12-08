import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { formatMoney, formatPercent, formatDateTime, getCollator, collator } from '../dist/format.js';
import { LocaleProvider, messagesFor, tr, en } from '../dist/locale.js';
import { DataTable } from '../dist/DataTable.js';
import { Money } from '../dist/Money.js';
import { Banner } from '../dist/Banner.js';
import { FormField } from '../dist/FormField.js';
import { TextField } from '../dist/TextField.js';
import { Select } from '../dist/Select.js';

test('formatters: tr-TR by default, another locale on request, minus stays U+2212', () => {
  assert.equal(formatMoney(-1234.56), '−₺1.234,56');
  assert.equal(formatMoney(-1234.56, { locale: 'en-US' }), '−₺1,234.56');
  assert.equal(formatMoney(5, { locale: 'en-US', currency: 'EUR' }), '€5.00');
  assert.equal(formatPercent(0.124, { sign: true, locale: 'en-US' }), '+12.4%');
  assert.equal(formatDateTime('2026-12-05T11:32:00Z', { timeZone: 'Europe/Istanbul' }), '05.12.2026 14:32');
  assert.equal(formatDateTime('2026-12-05T11:32:00Z', { timeZone: 'Europe/Istanbul', locale: 'en-GB' }), '05/12/2026, 14:32');
  assert.equal(getCollator(), collator);
  assert.equal(getCollator('en-US'), getCollator('en-US'));
});

test('messages: Turkish for tr, English for every other language; both sets complete', () => {
  assert.equal(messagesFor('tr-TR'), tr);
  assert.equal(messagesFor('TR'), tr);
  assert.equal(messagesFor('en-US'), en);
  assert.equal(messagesFor('de-DE'), en);
  assert.deepEqual(Object.keys(en).sort(), Object.keys(tr).sort());
});

test('LocaleProvider: labels and formats reach components; props still win', () => {
  const cols = [{ id: 'a', header: 'Tutar', type: 'money', value: (r) => r.a, total: true }, { id: 'b', header: 'Ad', value: (r) => r.b }];
  const table = (props) => h(DataTable, { columns: [cols[1], cols[0]], rows: [{ a: 1234.5, b: 'x' }], rowId: (r) => r.b, caption: 'T', ...props });

  assert.match(renderToStaticMarkup(table()), /Toplam/);
  assert.match(renderToStaticMarkup(table()), /₺1\.234,50/);
  const english = renderToStaticMarkup(h(LocaleProvider, { locale: 'en-US' }, table()));
  assert.match(english, />Total</);
  assert.match(english, /₺1,234\.50/);
  assert.match(renderToStaticMarkup(h(LocaleProvider, { locale: 'en-US' }, table({ rows: [] }))), /No records/);
  assert.match(renderToStaticMarkup(h(LocaleProvider, { locale: 'en-US', messages: { total: 'Sum' } }, table())), />Sum</);
  assert.match(renderToStaticMarkup(h(LocaleProvider, { locale: 'en-US' }, table({ totalLabel: 'Grand total' }))), />Grand total</);

  assert.equal(renderToStaticMarkup(h(LocaleProvider, { locale: 'en-US' }, h(Money, { value: -5 }))).includes('−₺5.00'), true);
  assert.match(renderToStaticMarkup(h(LocaleProvider, { locale: 'en-US' }, h(Banner, { onDismiss() {} }, 'x'))), /aria-label="Close"/);
  assert.match(renderToStaticMarkup(h(Banner, { onDismiss() {} }, 'x')), /aria-label="Kapat"/);
});

test('FormField wires label, hint, error, invalid and required into its control', () => {
  const html = renderToStaticMarkup(
    h(FormField, { label: 'Vergi no', hint: '10 hane', error: 'Eksik', required: true, htmlFor: 'tax' }, h(TextField, { name: 'tax' })),
  );
  assert.match(html, /<label for="tax"/);
  assert.match(html, /<input[^>]*id="tax"/);
  assert.match(html, /aria-describedby="tax-hint tax-error"/);
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /required=""/);
  assert.match(html, /id="tax-error"[\s\S]*Hata: <\/span>Eksik/);

  const valid = renderToStaticMarkup(h(FormField, { label: 'Ad', htmlFor: 'n' }, h(TextField, { name: 'n' })));
  assert.doesNotMatch(valid, / (?:aria-invalid|aria-describedby|required)=/);
});

test('Select: built-in placeholder follows the locale; required placeholder is not selectable', () => {
  const opts = [{ value: 'a', label: 'A' }];
  assert.match(renderToStaticMarkup(h(Select, { options: opts, placeholder: true, 'aria-label': 'x' })), /<option value="" selected="">Seçin<\/option>/);
  assert.match(
    renderToStaticMarkup(h(LocaleProvider, { locale: 'en-US' }, h(Select, { options: opts, placeholder: true, required: true, 'aria-label': 'x' }))),
    /<option value="" disabled="" selected="">Select<\/option>/,
  );
});

test('Combobox: combobox + hidden listbox, FormField wiring, selected label and hidden form value', async () => {
  const { Combobox } = await import('../dist/Combobox.js');
  const opts = [{ value: 'c1', label: 'Çınar Yapı' }, { value: 'c2', label: 'İpek Tekstil' }];
  const html = renderToStaticMarkup(h(FormField, { label: 'Cari', error: 'Seçin', required: true }, h(Combobox, { options: opts, defaultValue: 'c2', name: 'cari' })));
  assert.match(html, /role="combobox" aria-expanded="false" aria-controls="([^"]+)"[\s\S]*value="İpek Tekstil"/);
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /required=""/);
  assert.match(html, /<input type="hidden" name="cari" value="c2"\/>/);
  assert.match(html, /role="listbox"[^>]*tabindex="-1" hidden=""/);
  const en = renderToStaticMarkup(h(LocaleProvider, { locale: 'en-US' }, h(Combobox, { options: [] })));
  assert.match(en, /No results/);
});

test('ConfirmDialog: alertdialog named by title, cancel before confirm, type-to-confirm label', async () => {
  const { ConfirmDialog } = await import('../dist/ConfirmDialog.js');
  const base = { open: true, onOpenChange: () => {}, onConfirm: () => {}, title: 'Silinsin mi?', description: 'Geri alınamaz.', confirmLabel: 'Sil' };
  const html = renderToStaticMarkup(h(ConfirmDialog, { ...base, requireText: 'FŞ-1' }));
  assert.match(html, /<dialog role="alertdialog" aria-labelledby="([^"]+)" aria-describedby="([^"]+)"[\s\S]*id="\1"[^>]*>Silinsin mi\?/);
  assert.match(html, />Onaylamak için FŞ-1 yazın</);
  assert.match(html, />Vazgeç<\/button><button type="submit"[^>]*disabled=""[^>]*>Sil</);
  const en = renderToStaticMarkup(h(LocaleProvider, { locale: 'en-US' }, h(ConfirmDialog, base)));
  assert.match(en, />Cancel</);
});

test('Tooltip: hidden role=tooltip linked by aria-describedby, skipped when it repeats aria-label', async () => {
  const { Tooltip } = await import('../dist/Tooltip.js');
  const a = renderToStaticMarkup(h(Tooltip, { content: 'Yazdır (⌘P)' }, h('button', { 'aria-label': 'Yazdır' })));
  assert.match(a, /<button aria-label="Yazdır" aria-describedby="([^"]+)"><\/button><span id="\1" role="tooltip" hidden=""/);
  const b = renderToStaticMarkup(h(Tooltip, { content: 'Yazdır' }, h('button', { 'aria-label': 'Yazdır' })));
  assert.doesNotMatch(b, /aria-describedby/);
});

test('FileUpload helpers and markup: bytes, accept rules, FormField label on the real input', async () => {
  const { FileUpload, formatBytes, acceptsFile } = await import('../dist/FileUpload.js');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(12_700), '12,4 KB');
  assert.equal(formatBytes(1_258_291), '1,2 MB');
  assert.equal(formatBytes(1_258_291, 'en-US'), '1.2 MB');
  assert.ok(acceptsFile({ name: 'A.XML', type: '' }, '.xml,application/xml'));
  assert.ok(acceptsFile({ name: 'a.png', type: 'image/png' }, 'image/*'));
  assert.ok(!acceptsFile({ name: 'a.png', type: 'image/png' }, '.xml,application/xml'));
  assert.ok(acceptsFile({ name: 'any', type: '' }));
  const html = renderToStaticMarkup(h(FormField, { label: 'Ek', hint: 'PDF' }, h(FileUpload, { onFilesAdd: () => {}, items: [{ id: '1', name: 'a.pdf', size: 10, status: 'done' }], onRemove: () => {} })));
  assert.match(html, /<label for="([^"]+)"[^>]*>Ek<\/label>[\s\S]*<input id="\1" type="file" aria-describedby="\1-hint"/);
  assert.match(html, /aria-label="Kaldır: a\.pdf"/);
  assert.match(html, />Yüklendi</);
});
