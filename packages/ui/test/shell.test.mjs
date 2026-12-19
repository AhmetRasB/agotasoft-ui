import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Sidebar } from '../dist/Sidebar.js';
import { MobileTabBar } from '../dist/MobileTabBar.js';

test('Sidebar: a locked item is no link, has aria-disabled, lock icon and its reason', () => {
  const html = renderToStaticMarkup(
    h(Sidebar, {
      sections: [
        { title: 'Modüller', items: [
          { id: 'uretim', label: 'Üretim', href: '/uretim', locked: true, lockedReason: 'Planınıza dahil değil', items: [{ id: 'x', label: 'X', href: '/x' }] },
          { id: 'ik', label: 'İK', href: '/ik', locked: true },
          { id: 'cari', label: 'Cari', href: '/cari' },
        ] },
      ],
    }),
  );
  assert.doesNotMatch(html, /href="\/uretim"|href="\/ik"|href="\/x"/);
  assert.match(html, /href="\/cari"/);
  assert.equal((html.match(/aria-disabled="true"/g) ?? []).length, 2);
  assert.match(html, /title="Planınıza dahil değil"[\s\S]*Üretim[\s\S]*lucide-lock[\s\S]*sr-only">, Planınıza dahil değil</);
  assert.match(html, /sr-only">, Kilitli</);
  assert.doesNotMatch(html, /aria-expanded/);
});

test('MobileTabBar: action tabs render as buttons, page tabs as links', () => {
  const html = renderToStaticMarkup(
    h(MobileTabBar, {
      activeId: 'bugun',
      items: [
        { id: 'bugun', label: 'Bugün', href: '/', icon: null },
        { id: 'ara', label: 'Ara', icon: null, onSelect: () => {} },
      ],
    }),
  );
  assert.match(html, /<a href="\/" aria-current="page"/);
  assert.match(html, /<button type="button" class="[^"]*w-full[^"]*">[\s\S]*Ara/);
  assert.equal((html.match(/aria-current/g) ?? []).length, 1);
});

test('CommandPalette: controlled query, manualFilter keeps server results, loading text', async () => {
  const { CommandPalette } = await import('../dist/CommandPalette.js');
  const commands = [{ id: 'a', label: 'Bursa Dokuma A.Ş.', onSelect: () => {} }];
  const base = { open: true, onOpenChange: () => {}, hotkey: false, onQueryChange: () => {} };
  const filtered = renderToStaticMarkup(h(CommandPalette, { ...base, commands, query: '120.01' }));
  assert.match(filtered, /value="120.01"/);
  assert.doesNotMatch(filtered, /Bursa Dokuma/);
  const manual = renderToStaticMarkup(h(CommandPalette, { ...base, commands, query: '120.01', manualFilter: true }));
  assert.match(manual, /role="option"[^>]*>[\s\S]*Bursa Dokuma/);
  const loading = renderToStaticMarkup(h(CommandPalette, { ...base, commands: [], query: 'bur', manualFilter: true, loading: true }));
  assert.match(loading, /aria-busy="true"/);
  assert.match(loading, /aria-live="polite"[^>]*>Yükleniyor…</);
});
