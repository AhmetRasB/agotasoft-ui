import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Avatar, initials } from '../dist/Avatar.js';
import { Menu } from '../dist/Menu.js';
import { Sidebar } from '../dist/Sidebar.js';

test('initials: first letters of two words, Turkish upper case, punctuation skipped', () => {
  assert.equal(initials('Agota Tekstil A.Ş.'), 'AT');
  assert.equal(initials('ahmet r.'), 'AR');
  assert.equal(initials('ilker'), 'İ');
  assert.equal(initials('  (Örnek)  şirket '), 'ÖŞ');
  assert.equal(initials(''), '');
});

test('Avatar: named image by default, hidden next to a visible name, picture with empty alt', () => {
  assert.match(renderToStaticMarkup(h(Avatar, { name: 'Agota Tekstil' })), /^<span role="img" aria-label="Agota Tekstil" title="Agota Tekstil" class="[^"]*rounded-badge[^"]*size-6[^"]*">AT<\/span>$/);
  const hidden = renderToStaticMarkup(h(Avatar, { name: 'Ahmet R.', size: 'sm', 'aria-hidden': true }));
  assert.doesNotMatch(hidden, /role=|aria-label=/);
  assert.match(hidden, /size-5/);
  assert.match(renderToStaticMarkup(h(Avatar, { name: 'X Y', src: '/a.png' })), /<img src="\/a\.png" alt=""/);
});

test('Menu: closed markup is a menu button; block variant shows the up/down chevron', () => {
  const html = renderToStaticMarkup(h(Menu, { trigger: 'Agota', label: 'Şirket: Agota', variant: 'block', items: [{ id: 'a', label: 'Agota', checked: true }, { id: 'b', label: 'Beta', checked: false }] }));
  assert.match(html, /<button type="button" id="[^"]+-button" aria-haspopup="menu" aria-expanded="false" aria-label="Şirket: Agota"/);
  assert.doesNotMatch(html, /role="menu"/, 'closed: no popup in the DOM');
  assert.match(html, /lucide-chevrons-up-down/);
  assert.match(html, /w-full/);
  assert.match(renderToStaticMarkup(h(Menu, { trigger: 'x', items: [] })), /lucide-chevron-down/);
});

test('Sidebar: current item framed in primary; spacing follows density tokens', () => {
  const html = renderToStaticMarkup(
    h(Sidebar, {
      header: 'H',
      footer: 'F',
      activeId: 'inv',
      sections: [{ items: [{ id: 'home', label: 'Ana', href: '/' }] }, { title: 'Satış', items: [{ id: 'sales', label: 'Satış', items: [{ id: 'inv', label: 'Faturalar', href: '/inv' }] }] }],
    }),
  );
  assert.match(html, /<a href="\/inv" class="[^"]*border-primary bg-accent font-medium[^"]*" aria-current="page"/);
  assert.doesNotMatch(html, /<a href="\/inv" class="[^"]*border-transparent/, 'one border colour on the active item');
  assert.match(html, /<a href="\/" class="[^"]*h-\(--control-h\)[^"]*border-transparent/);
  assert.doesNotMatch(html, /href="\/" class="[^"]*border-primary/);
  assert.match(html, /py-\(--cell-px\)">H</);
  assert.match(html, /mt-\[calc\(var\(--cell-px\)\+4px\)\]/);
});

test('Menu: icon variant is a square button without a chevron, named by label', () => {
  const html = renderToStaticMarkup(h(Menu, { variant: 'icon', label: 'Diğer işlemler', trigger: h('svg', { 'aria-hidden': true }), items: [{ id: 'a', label: 'Kopyala' }] }));
  assert.match(html, /aria-label="Diğer işlemler"/);
  assert.match(html, /w-\(--control-h\) justify-center/);
  assert.doesNotMatch(html, /lucide-chevron/);
});

test('Menu: renderLink is typed to receive the menu item props (compile-time contract kept in source)', async () => {
  const { readFileSync } = await import('node:fs');
  const dts = readFileSync(new URL('../dist/Menu.d.ts', import.meta.url), 'utf8');
  assert.match(dts, /href\?: string/);
  assert.match(dts, /interface MenuLinkRenderProps extends LinkRenderProps/);
  assert.match(dts, /renderLink\?: \(props: MenuLinkRenderProps\) => ReactNode/);
});
