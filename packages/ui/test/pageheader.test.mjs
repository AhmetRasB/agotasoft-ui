import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PageHeader } from '../dist/PageHeader.js';
import { LocaleProvider } from '../dist/locale.js';

test('PageHeader: h1 title, scope text, status and actions in one row', () => {
  const html = renderToStaticMarkup(
    h(PageHeader, {
      title: 'Cariler',
      description: '64 aktif cari',
      status: h('span', { 'data-chip': '' }, 'Dengeli'),
      actions: h('button', { type: 'button' }, 'Yeni cari'),
      'data-testid': 'ph',
    }),
  );
  assert.match(html, /data-testid="ph"/);
  assert.match(html, /<h1[^>]*>Cariler<\/h1>/);
  assert.match(html, /64 aktif cari/);
  assert.match(html, /data-chip/);
  assert.match(html, /<button type="button">Yeni cari<\/button>/);
  assert.doesNotMatch(html, /<nav/);
});

test('PageHeader: breadcrumb nav lists parents only, links through renderLink', () => {
  const html = renderToStaticMarkup(
    h(PageHeader, {
      title: 'Bursa Dokuma A.Ş.',
      level: 2,
      breadcrumbs: [{ label: 'Cari' }, { label: 'Cariler', href: '/cari' }],
      renderLink: (p) => h('a', { ...p, 'data-router': '' }),
    }),
  );
  assert.match(html, /<nav aria-label="Sayfa yolu"/);
  assert.equal((html.match(/<li/g) ?? []).length, 2);
  assert.match(html, /<span class="[^"]*">Cari<\/span>/);
  assert.match(html, /<a href="\/cari" class="[^"]*" data-router="">Cariler<\/a>/);
  assert.match(html, /<h2[^>]*>Bursa Dokuma A.Ş.<\/h2>/);
  assert.equal((html.match(/aria-hidden="true"/g) ?? []).length, 2);
});

test('PageHeader: breadcrumb label follows the locale and the prop', () => {
  const crumbs = [{ label: 'Cari', href: '/cari' }];
  const en = renderToStaticMarkup(h(LocaleProvider, { locale: 'en-US' }, h(PageHeader, { title: 'Customers', breadcrumbs: crumbs })));
  assert.match(en, /aria-label="Breadcrumb"/);
  assert.match(renderToStaticMarkup(h(PageHeader, { title: 'X', breadcrumbs: crumbs, breadcrumbLabel: 'Konum' })), /aria-label="Konum"/);
});
