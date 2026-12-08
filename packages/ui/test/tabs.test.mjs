import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Tabs } from '../dist/Tabs.js';

const items = [
  { id: 'a', label: 'Özet', content: 'panel-a' },
  { id: 'b', label: 'Hareketler', badge: 3, content: 'panel-b', disabled: true },
  { id: 'c', label: 'Belgeler', content: 'panel-c' },
];

test('Tabs: ARIA wiring, one tab stop, only the selected panel', () => {
  const html = renderToStaticMarkup(h(Tabs, { label: 'Cari', items }));
  assert.match(html, /role="tablist" aria-label="Cari"/);
  assert.equal((html.match(/role="tab"/g) ?? []).length, 3);
  assert.equal((html.match(/tabindex="0"/g) ?? []).length, 2); // selected tab + panel
  assert.match(html, /aria-selected="true"[^>]*aria-controls="([^"]+)"[\s\S]*role="tabpanel" id="\1"/);
  assert.match(html, /panel-a/);
  assert.doesNotMatch(html, /panel-c/);
});

test('Tabs: value wins; a disabled or unknown value falls back to the first enabled tab', () => {
  assert.match(renderToStaticMarkup(h(Tabs, { label: 'Cari', items, value: 'c' })), /panel-c/);
  assert.match(renderToStaticMarkup(h(Tabs, { label: 'Cari', items, value: 'b' })), /panel-a/);
  assert.match(renderToStaticMarkup(h(Tabs, { label: 'Cari', items, defaultValue: 'x' })), /panel-a/);
});
