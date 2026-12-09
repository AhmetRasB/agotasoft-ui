import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ToastProvider, useToast } from '../dist/Toast.js';
import { LocaleProvider } from '../dist/locale.js';

test('ToastProvider: the live region exists from the first render, named by the locale', () => {
  const html = renderToStaticMarkup(h(ToastProvider, null, h('main', null, 'x')));
  assert.match(html, /<main>x<\/main><div aria-live="polite" aria-atomic="true" class="sr-only"><\/div><div aria-live="assertive" aria-atomic="true" class="sr-only"><\/div><ol aria-label="Bildirimler"/);
  const en = renderToStaticMarkup(h(LocaleProvider, { locale: 'en-US' }, h(ToastProvider)));
  assert.match(en, /aria-label="Notifications"/);
});

test('useToast: throws outside a provider, returns show and dismiss inside', () => {
  const Probe = () => {
    const t = useToast();
    return h('span', null, typeof t.show + typeof t.dismiss);
  };
  assert.throws(() => renderToStaticMarkup(h(Probe)), /ToastProvider/);
  assert.match(renderToStaticMarkup(h(ToastProvider, null, h(Probe))), /functionfunction/);
});
