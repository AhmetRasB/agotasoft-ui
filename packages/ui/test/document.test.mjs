import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DocumentTotals } from '../dist/DocumentTotals.js';
import { ActionBar } from '../dist/ActionBar.js';
import { LocaleProvider } from '../dist/locale.js';

test('DocumentTotals: named group, lines and grand total as money, minus sign, nodes kept', () => {
  const html = renderToStaticMarkup(
    h(DocumentTotals, {
      'data-testid': 'dt',
      lines: [
        { label: 'Ara toplam', value: '110000.00' },
        { label: 'KDV (%20)', value: 22000 },
        { label: 'Tevkifat (5/10)', value: '-11000.00' },
        { label: 'Not', value: h('em', null, 'yok') },
      ],
      total: { label: 'Genel toplam', value: '121000.00' },
    }),
  );
  assert.match(html, /^<div role="group" aria-label="Belge toplamları" data-testid="dt" class="[^"]*ml-auto/);
  assert.doesNotMatch(html, /sticky/);
  assert.match(html, /<dt class="text-muted-foreground">Ara toplam<\/dt><dd[^>]*>₺110\.000,00<\/dd>/);
  assert.match(html, />₺22\.000,00</);
  assert.match(html, />−₺11\.000,00</);
  assert.doesNotMatch(html, /\(₺/);
  assert.match(html, /<dd[^>]*><em>yok<\/em><\/dd>/);
  assert.match(html, /<div class="[^"]*grid-cols-subgrid[^"]*font-semibold[^"]*border-t[^"]*"><dt>Genel toplam<\/dt><dd[^>]*>₺121\.000,00<\/dd><\/div>/);
});

test('DocumentTotals: sticky, currency, English label, total alone has no rule', () => {
  const html = renderToStaticMarkup(
    h(LocaleProvider, { locale: 'en-US' }, h(DocumentTotals, { sticky: true, currency: 'USD', total: { label: 'Total', value: 5 } })),
  );
  assert.match(html, /aria-label="Document totals"/);
  assert.match(html, /sticky bottom-0/);
  assert.match(html, /\$5\.00/);
  assert.doesNotMatch(html, /border-t/);
});

test('ActionBar: named group, sticky, mobile only by default, children and props pass through', () => {
  const html = renderToStaticMarkup(h(ActionBar, { id: 'ab' }, h('button', { type: 'button' }, 'Vazgeç'), h('button', { type: 'submit', form: 'f' }, 'Kaydet')));
  assert.match(html, /^<div role="group" aria-label="Eylemler" id="ab" class="[^"]*sticky bottom-0[^"]*md:hidden/);
  assert.match(html, /safe-area-inset-bottom/);
  assert.match(html, /<button type="submit" form="f">Kaydet<\/button>/);
  const always = renderToStaticMarkup(h(ActionBar, { mobileOnly: false, label: 'Fatura', className: 'bottom-14' }));
  assert.doesNotMatch(always, /md:hidden/);
  assert.match(always, /aria-label="Fatura"/);
  assert.match(always, /bottom-14/);
});
