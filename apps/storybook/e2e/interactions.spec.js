// Keyboard and behavior checks for interactive components.
import { test, expect } from '@playwright/test';

const story = (id) => `/iframe.html?id=${id}&viewMode=story`;

test('CommandPalette: Turkish-insensitive search, arrows and Enter run a command', async ({ page }) => {
  await page.goto(story('core-commandpalette--open'));
  const input = page.getByRole('combobox');
  await expect(input).toBeFocused();
  await input.fill('satis');
  await expect(page.getByRole('option')).toHaveCount(1);
  await expect(page.getByRole('option', { selected: true })).toHaveText(/Yeni satış faturası/);
  await input.fill('');
  await input.press('ArrowDown');
  await expect(page.getByRole('option', { selected: true })).toHaveText(/Banka mutabakatı/);
  await input.press('Enter');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByTestId('last-command')).toHaveText('Banka mutabakatı');
  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('CommandPalette: a scrollable list is not a Tab stop', async ({ page }) => {
  await page.goto(story('core-commandpalette--open'));
  const list = page.getByRole('listbox');
  await list.evaluate((el) => { el.style.maxHeight = '60px'; }); // force overflow with the story's five commands
  await expect.poll(() => list.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await page.getByRole('combobox').press('Tab');
  await expect(list).not.toBeFocused();
});

test('Sheet: Escape closes and focus returns to the opener', async ({ page }) => {
  await page.goto(story('core-sheet--open'));
  const dialog = page.getByRole('dialog', { name: 'FŞ-2026-0142' });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  const opener = page.getByRole('button', { name: 'Open details' });
  await opener.click();
  await expect(dialog).toBeVisible();
  await page.getByRole('button', { name: 'Kapat' }).click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('DataTable: header buttons sort and set aria-sort; totals stay', async ({ page }) => {
  await page.goto(story('core-datatable--default'));
  const table = page.getByRole('table', { name: 'Sales invoices' });
  const amount = table.getByRole('columnheader', { name: 'Amount' });
  await amount.getByRole('button').click();
  await expect(amount).toHaveAttribute('aria-sort', 'ascending');
  await expect(table.locator('tbody tr').first()).toContainText('−₺850,00');
  await amount.getByRole('button').click();
  await expect(amount).toHaveAttribute('aria-sort', 'descending');
  await expect(table.locator('tbody tr').first()).toContainText('₺18.450,00');
  const customer = table.getByRole('columnheader', { name: 'Customer' });
  await customer.getByRole('button').click();
  await expect(table.locator('tbody tr td:nth-child(2)')).toHaveText([
    'Akdeniz Lojistik', 'Çınar Yapı Ltd.', 'Ilgaz Turizm', 'İpek Tekstil', 'Şimşek Gıda A.Ş.', 'Zeytin Dalı Kooperatifi',
  ]);
  await expect(table.locator('tfoot')).toContainText('₺38.231,05');
});

test('DataTable desk: search ignores Turkish case, totals follow, header and totals stay while scrolling', async ({ page }) => {
  await page.goto(story('core-datatable--desk'));
  const table = page.getByRole('table', { name: 'Journal, December 2026' });
  const rows = table.locator('tbody tr');
  await expect(rows).toHaveCount(60);
  const search = page.getByRole('searchbox', { name: 'Search entries' });
  await search.fill('ılgaz');
  await expect(rows.first()).toContainText('Ilgaz Turizm');
  const ilgaz = await rows.count();
  expect(ilgaz).toBeGreaterThan(0);
  expect(ilgaz).toBeLessThan(60);
  for (const text of await table.locator('tbody tr td:nth-child(4)').allTextContents()) expect(text).toBe('Ilgaz Turizm');
  await search.fill('yok böyle bir kayıt');
  await expect(table).toContainText('Eşleşen kayıt yok');
  await expect(table.locator('tfoot')).toHaveCount(0);
  await search.fill('');
  await expect(rows).toHaveCount(60);

  const scroller = table.locator('xpath=..');
  await scroller.evaluate((el) => el.scrollTo(400, 400));
  const box = await scroller.boundingBox();
  const head = await table.locator('thead').boundingBox();
  const foot = await table.locator('tfoot').boundingBox();
  const first = await rows.nth(30).locator('td').first().boundingBox();
  expect(Math.abs(head.y - box.y)).toBeLessThan(2);
  expect(Math.abs(foot.y + foot.height - (box.y + box.height))).toBeLessThan(2);
  expect(Math.abs(first.x - box.x)).toBeLessThan(2);
});

test('DataTable ledger: pinned rows stay in view and out of the sort; controlled sort writes ?sort=', async ({ page }) => {
  await page.goto(story('core-datatable--ledger'));
  const root = page.getByTestId('ledger');
  const table = root.getByRole('table', { name: /Account ledger/ });
  const param = page.getByTestId('sort-param');
  await expect(param).toHaveText('?sort=date');
  await expect(table.locator('thead tr[data-pinned="opening"]')).toContainText('Carried forward');
  await expect(table.locator('thead tr[data-pinned="opening"]')).toContainText('₺18.250,00');
  await expect(table.locator('tfoot tr[data-pinned]')).toHaveCount(2);
  const date = table.getByRole('columnheader', { name: 'Date' });
  await expect(date).toHaveAttribute('aria-sort', 'ascending');
  await date.getByRole('button').click();
  await expect(param).toHaveText('?sort=-date');
  await expect(date).toHaveAttribute('aria-sort', 'descending');
  await date.getByRole('button').click();
  await expect(param).toHaveText('?sort=');
  await expect(date).not.toHaveAttribute('aria-sort', /./);
  await table.getByRole('columnheader', { name: 'Debit' }).getByRole('button').click();
  await expect(param).toHaveText('?sort=debit');
  await expect(table.locator('thead tr[data-pinned="opening"]')).toBeVisible();
  const w = await date.evaluate((el) => el.getBoundingClientRect().width);
  expect(Math.abs(w - 112)).toBeLessThan(2);

  await page.setViewportSize({ width: 800, height: 420 });
  const scroller = table.locator('xpath=..');
  await scroller.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  const box = await scroller.boundingBox();
  const head = await table.locator('thead').boundingBox();
  const foot = await table.locator('tfoot').boundingBox();
  expect(Math.abs(head.y - box.y)).toBeLessThan(2);
  expect(Math.abs(foot.y + foot.height - (box.y + box.height))).toBeLessThan(2);
});

test('DataTable summary: the bar stays at the bottom of the scrolling panel', async ({ page }) => {
  await page.goto(story('core-datatable--summary'));
  const panel = page.getByTestId('panel');
  const root = page.getByTestId('parties');
  const bar = root.locator('> div').last();
  await expect(bar).toContainText('Subtotal (40 parties)');
  await expect(bar.locator('dd').first()).toHaveClass(/text-danger-fg/);
  const atBottom = async () => {
    const p = await panel.boundingBox();
    const b = await bar.boundingBox();
    expect(Math.abs(b.y + b.height - (p.y + p.height))).toBeLessThan(2);
  };
  await atBottom();
  await panel.evaluate((el) => el.scrollTo(0, 400));
  await atBottom();
  await panel.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await atBottom();
  const row = await root.locator('tbody tr').last().boundingBox();
  const b = await bar.boundingBox();
  expect(row.y + row.height).toBeLessThanOrEqual(b.y + 1);
});

test('DocumentTotals and ActionBar: totals stay above the action bar while the form scrolls; outside submit works', async ({ page }) => {
  await page.goto(story('core-documenttotals--sticky-in-form'));
  const panel = page.getByTestId('panel');
  const totals = page.getByRole('group', { name: 'Belge toplamları' });
  const actions = page.getByRole('group', { name: 'Eylemler' });
  await expect(totals).toContainText('−₺11.000,00');
  const check = async () => {
    const p = await panel.boundingBox();
    const a = await actions.boundingBox();
    expect(Math.abs(a.y + a.height - (p.y + p.height))).toBeLessThan(2);
    const t = await totals.boundingBox();
    expect(t.y + t.height).toBeLessThanOrEqual(a.y + 1);
    expect(t.y).toBeGreaterThanOrEqual(p.y);
  };
  await check();
  await panel.evaluate((el) => el.scrollTo(0, 300));
  await check();
  await panel.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await check();
  const submitted = page.evaluate(() => new Promise((r) => document.getElementById('invoice-form').addEventListener('submit', () => r(true), { once: true })));
  await actions.getByRole('button', { name: "GİB'e gönder" }).click();
  expect(await submitted).toBe(true);
});

test('DataTable cells: arrows, Shift ranges, range sum, copy as TSV, Enter opens', async ({ page }) => {
  await page.goto(story('core-datatable--cells'));
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => ((window.copied = t), Promise.resolve()) } });
  });
  const grid = page.getByRole('grid', { name: 'Journal, December 2026' });
  const active = async () => (await grid.getAttribute('aria-activedescendant')) ?? '';
  await grid.locator('tbody tr').nth(0).locator('td').nth(5).click();
  await expect(grid).toBeFocused();
  const start = await active();
  expect(await page.locator(`[id="${start}"]`).textContent()).toBe('₺10,00');

  await page.keyboard.press('ArrowRight');
  expect(await page.locator(`[id="${await active()}"]`).textContent()).toBe('');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Shift+ArrowDown');
  await page.keyboard.press('Shift+ArrowDown');
  await page.keyboard.press('Shift+ArrowDown');
  const status = page.getByText(/^4 hücre/);
  await expect(status).toHaveText('4 hücre · Toplam ₺425,95');
  await expect(grid.locator('td[aria-selected="true"]')).toHaveCount(4);

  await page.keyboard.press('ControlOrMeta+c');
  await expect(page.getByText('4 hücre kopyalandı')).toBeVisible();
  expect(await page.evaluate(() => window.copied)).toBe('10,00\r\n\r\n168,38\r\n247,57');

  await page.keyboard.press('Escape');
  await expect(grid.locator('td[aria-selected="true"]')).toHaveCount(1);
  await page.keyboard.press('ControlOrMeta+ArrowDown');
  const last = page.locator(`[id="${await active()}"]`);
  await expect(last).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('opened')).toHaveText('Opened: Y-1060');
});

test('DataTable 10,000 rows: fast first render, windowed DOM, keys reach the last row', async ({ page }) => {
  await page.goto(story('core-datatable--journal-10-k'));
  const grid = page.getByRole('grid', { name: 'Journal, 10,000 lines' });
  await expect(grid).toHaveAttribute('aria-rowcount', '10002');
  const ms = Number(await page.getByTestId('render-ms').textContent());
  console.log(`10,000-row first render: ${ms} ms`);
  expect(ms).toBeLessThan(1000);
  const drawn = () => grid.locator('tbody tr[data-row]').count();
  expect(await drawn()).toBeLessThan(80);
  await expect(grid.locator('tfoot')).toContainText('₺');

  const scroller = grid.locator('xpath=..');
  await scroller.evaluate((el) => el.scrollTo(0, el.scrollHeight / 2));
  await expect(grid.locator('tbody tr[aria-rowindex="5002"]')).toBeVisible();
  expect(await drawn()).toBeLessThan(80);

  await scroller.evaluate((el) => el.scrollTo(0, 0));
  await grid.locator('tbody tr[data-row="0"] td').nth(2).click();
  await page.keyboard.press('ControlOrMeta+End');
  const last = page.locator(`[id="${await grid.getAttribute('aria-activedescendant')}"]`);
  await expect(last).toBeInViewport();
  await expect(last.locator('xpath=..')).toHaveAttribute('aria-rowindex', '10001');
  await page.keyboard.press('Shift+ArrowUp');
  await expect(page.getByText(/^2 hücre/)).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('opened')).not.toHaveText('Opened: ');
});

test('Sidebar: active page is marked and groups toggle', async ({ page }) => {
  await page.goto(story('core-sidebar--default'));
  await expect(page.getByRole('link', { name: 'Invoices' })).toHaveAttribute('aria-current', 'page');
  const sales = page.getByRole('button', { name: 'Sales' });
  await expect(sales).toHaveAttribute('aria-expanded', 'true');
  await sales.click();
  await expect(sales).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('link', { name: 'Invoices' })).toBeHidden();
});

test('CommandPalette: server search through query, manualFilter and loading', async ({ page }) => {
  await page.goto(story('core-commandpalette--server-search'));
  const input = page.getByRole('combobox');
  await input.fill('iplik');
  await expect(input).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByText('Yükleniyor…')).toBeVisible();
  await expect(page.getByRole('option')).toHaveCount(1);
  await expect(page.getByRole('option', { selected: true })).toHaveText(/Marmara İplik/);
  await expect(input).not.toHaveAttribute('aria-busy', 'true');
});

test('Sidebar: locked modules are visible, not links, and say why', async ({ page }) => {
  await page.goto(story('core-sidebar--locked-modules'));
  await expect(page.getByRole('link', { name: /Production/ })).toHaveCount(0);
  const locked = page.getByText('Production', { exact: true });
  await expect(locked).toBeVisible();
  await locked.click();
  await expect(page).not.toHaveURL(/#production/);
  await expect(page.locator('[aria-disabled="true"]').first()).toContainText('Not in your plan');
});

test('MobileTabBar: action tabs are buttons', async ({ page }) => {
  await page.goto(story('core-mobiletabbar--with-action-tabs'));
  await expect(page.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: 'More' }).click();
  await expect(page.getByTestId('last-action')).toHaveText('more');
  await page.getByRole('button', { name: 'Search' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('last-action')).toHaveText('search');
});

test('Forms: labels focus controls, Switch and RadioGroup work by keyboard', async ({ page }) => {
  await page.goto(story('forms-switch--default'));
  const auto = page.getByRole('switch', { name: 'Otomatik gönder' });
  await expect(auto).toBeChecked();
  await auto.focus();
  await page.keyboard.press('Space');
  await expect(auto).not.toBeChecked();
  await page.getByText('Günlük özet e-postası').click();
  await expect(page.getByRole('switch', { name: 'Günlük özet e-postası' })).toBeChecked();

  await page.goto(story('forms-radiogroup--default'));
  const group = page.getByRole('group', { name: 'Fatura tipi' });
  await group.getByRole('radio', { name: 'Satış' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(group.getByRole('radio', { name: 'İade' })).toBeChecked();
  await expect(group.getByRole('radio', { name: 'İade' })).toBeFocused();

  await page.goto(story('forms-formfield--states'));
  await page.locator('label', { hasText: 'Vergi no' }).click();
  const tax = page.getByRole('textbox', { name: 'Vergi no' });
  await expect(tax).toBeFocused();
  await expect(tax).toHaveAttribute('aria-invalid', 'true');
  await expect(tax).toHaveAccessibleDescription(/10 haneli vergi kimlik numarası Hata: Vergi no 10 haneli olmalı/);
});

test('Recipe form: submit shows errors and focuses the first invalid field; valid data saves', async ({ page }) => {
  await page.goto(story('recipes-screens--form-with-validation-page'));
  await page.getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.getByRole('textbox', { name: 'Unvan' })).toBeFocused();
  await expect(page.getByText('Vergi no 10 haneli olmalı')).toBeVisible();
  await page.getByRole('textbox', { name: 'Unvan' }).fill('Demir Yapı Ltd. Şti.');
  await page.getByRole('textbox', { name: 'Vergi no' }).fill('1234567890');
  await page.getByRole('combobox', { name: 'Vergi dairesi' }).selectOption('kadikoy');
  await page.getByRole('radio', { name: 'Müşteri' }).check();
  await page.getByRole('button', { name: 'Kaydet' }).click();
  await expect(page.getByRole('list', { name: 'Bildirimler' }).getByText('Cari kaydedildi')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Unvan' })).toHaveValue('');
});

test('Toast: undo runs and closes, Escape closes, timed toasts close and replace by id', async ({ page }) => {
  await page.goto(story('feedback-toast--default'));
  const region = page.getByRole('list', { name: 'Bildirimler' });
  await expect(region).not.toHaveAttribute('aria-live'); // announced through hidden regions instead
  const polite = page.locator('[aria-live=polite]');
  const assertive = page.locator('[aria-live=assertive]');
  await page.getByRole('button', { name: 'Gönder' }).click();
  await expect(assertive).toHaveText('e-Fatura gönderilemedi. GİB yanıt vermedi.');
  await expect(polite).toHaveText('');
  await page.getByRole('button', { name: 'Hepsini kapat' }).click();
  await page.getByRole('button', { name: 'Sil' }).click();
  await expect(polite).toHaveText('3 kayıt silindi');
  await expect(assertive).toHaveText('');
  await expect(page.getByTestId('rows')).toHaveText('Kayıt: 0');
  await expect(region.getByText('3 kayıt silindi')).toBeVisible();
  await region.getByRole('button', { name: 'Geri al' }).click();
  await expect(page.getByTestId('rows')).toHaveText('Kayıt: 3');
  await expect(region.getByRole('listitem')).toHaveCount(0);

  await page.getByRole('button', { name: 'Kaydet' }).click();
  await region.getByRole('button', { name: 'Kapat' }).focus();
  await page.keyboard.press('Escape');
  await expect(region.getByRole('listitem')).toHaveCount(0);

  const autosave = page.getByRole('button', { name: 'Otomatik kayıt' });
  await autosave.click();
  await autosave.click();
  await expect(region.getByRole('listitem')).toHaveCount(1);
  await page.mouse.move(0, 0);
  await expect(region.getByRole('listitem')).toHaveCount(0, { timeout: 5000 });
});

test('Tabs: one tab stop, arrows wrap and skip disabled, Home/End, manual activation', async ({ page }) => {
  await page.goto(story('navigation-tabs--default'));
  const list = page.getByRole('tablist', { name: 'Demir Yapı Ltd. Şti.' });
  const tab = (name) => list.getByRole('tab', { name });
  await expect(tab('Özet')).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: 'Özet' })).toContainText('Bakiye');
  await tab('Özet').focus();
  await page.keyboard.press('ArrowRight');
  await expect(tab(/Hareketler/)).toBeFocused();
  await expect(tab(/Hareketler/)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByTestId('selected')).toHaveText('Seçili: hareketler');
  await page.keyboard.press('End');
  await expect(tab('Notlar')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(tab(/Belgeler/)).toBeFocused(); // e-Fatura is disabled
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowLeft');
  await expect(tab('Notlar')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('tabpanel', { name: 'Notlar' })).toBeFocused();

  await page.goto(story('navigation-tabs--manual-activation'));
  await page.getByRole('tab', { name: 'Özet' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: /Hareketler/ })).toBeFocused();
  await expect(page.getByTestId('selected')).toHaveText('Seçili: ozet');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('selected')).toHaveText('Seçili: hareketler');
});

test('DataTable: rows by keyboard, Enter opens, Space and checkboxes select, bulk bar counts', async ({ page }) => {
  await page.goto(story('core-datatable--selection'));
  const table = page.getByRole('table', { name: 'Sales invoices' });
  const rows = table.locator('tbody tr');
  await expect(rows.first()).toHaveAttribute('tabindex', '0');
  await expect(rows.nth(1)).toHaveAttribute('tabindex', '-1');
  await expect(page.getByText('1 seçili')).toBeVisible();
  const all = table.getByRole('checkbox', { name: 'Tümünü seç' });
  await expect(all).toHaveJSProperty('indeterminate', true);

  await rows.first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(rows.nth(1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(rows.last()).toBeFocused();
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('opened')).toHaveText('Opened: FŞ-2026-0142');
  await page.keyboard.press(' ');
  await expect(table.getByRole('checkbox', { name: 'Seç: FŞ-2026-0142' })).toBeChecked();
  await expect(page.getByText('2 seçili')).toBeVisible();

  await table.getByRole('checkbox', { name: 'Seç: FŞ-2026-0139' }).click();
  await expect(page.getByTestId('opened')).toHaveText('Opened: FŞ-2026-0142'); // checkbox click does not open
  await all.click();
  await expect(table.getByRole('checkbox', { checked: true })).toHaveCount(7);
  await all.click();
  await expect(table.getByRole('checkbox', { checked: true })).toHaveCount(0);
  await expect(page.getByText(/seçili/)).toHaveCount(0);

  await rows.nth(2).click();
  await page.keyboard.press(' ');
  await page.getByRole('button', { name: 'Seçimi kaldır' }).click();
  await expect(table.getByRole('checkbox', { checked: true })).toHaveCount(0);
});

test('Combobox: Turkish search, arrows and Enter select, Escape restores, emptied field clears', async ({ page }) => {
  await page.goto(story('forms-combobox--default'));
  const input = page.getByRole('combobox', { name: 'Cari' });
  await expect(input).toHaveValue('Şimşek Gıda A.Ş.');
  await expect(input).toHaveAccessibleDescription('Unvan ya da vergi no');
  await input.click();
  await expect(page.getByRole('listbox')).toBeVisible();
  await input.fill('cinar');
  await expect(page.getByRole('option')).toHaveCount(1);
  await input.press('Enter');
  await expect(input).toHaveValue('Çınar Yapı Ltd.');
  await expect(page.getByTestId('value')).toHaveText('Değer: c1');
  await expect(page.getByRole('listbox')).toBeHidden();

  await input.fill('4444');
  await expect(page.getByRole('option', { selected: true })).toContainText('İpek Tekstil');
  await expect(page.getByTestId('value')).toHaveText('Değer: —'); // typing drops the selection at once
  await input.press('Escape');
  await expect(input).toHaveValue('Çınar Yapı Ltd.');
  await expect(page.getByTestId('value')).toHaveText('Değer: c1');

  await input.fill(''); // typing opens the list on the first option
  await input.press('ArrowDown');
  await expect(page.getByRole('option', { selected: true })).toContainText('Şimşek');
  await input.press('ArrowUp');
  await expect(page.getByRole('option', { selected: true })).toContainText('Çınar');
  await page.getByRole('option', { name: /Ilgaz/ }).click();
  await expect(page.getByTestId('value')).toHaveText('Değer: c3');
  await expect(input).toBeFocused();

  await input.fill('');
  await input.press('Tab'); // leave the field (the open list covers the text below)
  await expect(page.getByTestId('value')).toHaveText('Değer: —');
  await expect(page.locator('input[type=hidden][name=customer]')).toHaveValue('');
});

test('Combobox: typing a new search and leaving does not keep the old record', async ({ page }) => {
  await page.goto(story('forms-combobox--default'));
  const input = page.getByRole('combobox', { name: 'Cari' });
  await expect(page.getByTestId('value')).toHaveText('Değer: c2');
  await input.fill('ilg');
  await input.press('Tab');
  await expect(input).toHaveValue('');
  await expect(page.getByTestId('value')).toHaveText('Değer: —');
  await expect(page.locator('input[type=hidden][name=customer]')).toHaveValue('');
});

test('Combobox: a failed server search says so instead of "no results"', async ({ page }) => {
  await page.goto(story('forms-combobox--load-error'));
  const input = page.getByRole('combobox', { name: 'Cari (sunucu)' });
  await input.fill('ipek');
  await expect(page.getByRole('listbox')).toContainText('Arama yapılamadı');
  await expect(page.getByTestId('load-error')).toHaveText('Sunucuya ulaşılamadı');
});

test('Combobox: server search shows results after typing', async ({ page }) => {
  await page.goto(story('forms-combobox--server-search'));
  const input = page.getByRole('combobox', { name: 'Cari (sunucu)' });
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await input.fill('ipek');
  await expect(page.getByRole('option', { name: /İpek Tekstil/ })).toBeVisible();
  await input.press('Enter');
  await expect(input).toHaveValue('İpek Tekstil');
});

test('DatePicker: typing parses, invalid reverts, calendar by keyboard selects and Escape returns focus', async ({ page }) => {
  await page.goto(story('forms-datepicker--default'));
  const input = page.getByRole('textbox', { name: 'Vade tarihi' });
  await expect(input).toHaveValue('05.12.2026');
  await input.fill('17012027');
  await input.press('Tab');
  await expect(input).toHaveValue('17.01.2027');
  await expect(page.getByTestId('value')).toHaveText('Değer: 2027-01-17');
  await input.fill('31.04.2027');
  await input.press('Enter');
  await expect(input).toHaveValue('17.01.2027'); // not a real day
  await expect(input).toHaveAccessibleDescription(/"31\.04\.2027" bir tarih değil/);
  await input.fill('01.01.2030');
  await expect(input).not.toHaveAccessibleDescription(/bir tarih değil/); // typing again clears the notice
  await input.press('Enter');
  await expect(input).toHaveValue('17.01.2027'); // after max
  await expect(input).toHaveAccessibleDescription(/30\.06\.2027 ya da öncesi olmalı/);

  const toggle = page.getByRole('button', { name: 'Takvimi aç' });
  await toggle.click();
  const dialog = page.getByRole('dialog', { name: /Ocak 2027/i });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: /17 Ocak 2027/ })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await expect(dialog.getByRole('button', { name: /25 Ocak 2027/ })).toBeFocused();
  await page.keyboard.press('PageDown');
  await expect(page.getByRole('dialog', { name: /Şubat 2027/i })).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('value')).toHaveText('Değer: 2027-02-25');
  await expect(input).toHaveValue('25.02.2027');
  await expect(input).toBeFocused();

  await toggle.click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(toggle).toBeFocused();
});

test('DateRangePicker: presets set both ends; end cannot be before start', async ({ page }) => {
  await page.goto(story('forms-datepicker--range-with-presets'));
  const group = page.getByRole('group', { name: 'Dönem' });
  await group.getByRole('button', { name: 'Bu yıl' }).click();
  await expect(group.getByRole('button', { name: 'Bu yıl' })).toHaveAttribute('aria-pressed', 'true');
  const year = new Date().getFullYear();
  await expect(page.getByTestId('range')).toHaveText(`${year}-01-01 → ${year}-12-31`);
  const end = group.getByRole('textbox', { name: 'Bitiş' });
  await end.fill(`01.01.${year - 1}`);
  await end.press('Enter');
  await expect(end).toHaveValue(`31.12.${year}`);
});

test('ConfirmDialog: focus starts on cancel even when children hold a field', async ({ page }) => {
  await page.goto(story('overlays-confirmdialog--with-reason'));
  const dialog = page.getByRole('alertdialog', { name: 'Kişisel veriler silinsin mi?' });
  await expect(dialog.getByRole('button', { name: 'Vazgeç' })).toBeFocused();
});

test('ConfirmDialog: focus on cancel, Escape cancels, pending then closes, type-to-confirm, server error keeps it open', async ({ page }) => {
  await page.goto(story('overlays-confirmdialog--default'));
  const dialog = page.getByRole('alertdialog', { name: 'FŞ-2026-0142 silinsin mi?' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAccessibleDescription('Silinen fatura geri getirilemez.');
  await expect(dialog.getByRole('button', { name: 'Vazgeç' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  const opener = page.getByRole('button', { name: 'Faturayı sil' });
  await opener.click();
  const confirm = dialog.getByRole('button', { name: 'Faturayı sil' });
  await confirm.click();
  await expect(confirm).toBeDisabled();
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId('result')).toHaveText('Silindi');
  await expect(opener).toBeFocused();

  await page.goto(story('overlays-confirmdialog--type-to-confirm'));
  const field = page.getByRole('textbox', { name: 'Onaylamak için FŞ-2026-0142 yazın' });
  await expect(field).toBeFocused();
  await expect(page.getByRole('alertdialog').getByRole('button', { name: 'Faturayı sil' })).toBeDisabled();
  await field.fill('fş-2026-0142');
  await field.press('Enter');
  await expect(page.getByTestId('result')).toHaveText('Silindi');

  await page.goto(story('overlays-confirmdialog--server-error'));
  await page.getByRole('button', { name: 'Faturayı sil' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Faturayı sil' }).click();
  await expect(page.getByRole('alertdialog').getByRole('alert')).toHaveText(/e-Arşiv portalına gönderilmiş/);
  await expect(page.getByRole('alertdialog')).toBeVisible();
});

test('Pagination: range text, current page, gaps, previous/next, page size resets to page 1', async ({ page }) => {
  await page.goto(story('navigation-pagination--default'));
  const nav = page.getByRole('navigation', { name: 'Sayfalama' });
  await expect(nav).toContainText('1.312 kayıttan 101–125');
  await expect(nav.getByRole('button', { name: 'Sayfa 5', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(nav.getByRole('button', { name: /^Sayfa \d/ })).toHaveText(['1', '4', '5', '6', '53']);
  await nav.getByRole('button', { name: 'Sonraki sayfa' }).click();
  await expect(page.getByTestId('state')).toHaveText('page 6, size 25');
  await nav.getByRole('button', { name: 'Sayfa 53' }).click();
  await expect(nav.getByRole('button', { name: 'Sonraki sayfa' })).toBeDisabled();
  await expect(nav).toContainText('1.312 kayıttan 1.301–1.312');
  await nav.getByRole('combobox', { name: 'Sayfa başına' }).selectOption('100');
  await expect(page.getByTestId('state')).toHaveText('page 1, size 100');
  await expect(nav.getByRole('button', { name: 'Önceki sayfa' })).toBeDisabled();
});

test('Pagination: cursor mode without a total shows the page and previous/next only', async ({ page }) => {
  await page.goto(story('navigation-pagination--cursor'));
  const nav = page.getByRole('navigation', { name: 'Sayfalama' });
  await expect(nav).toContainText('Sayfa 1');
  await expect(nav.getByRole('button', { name: /^Sayfa \d/ })).toHaveCount(0);
  await expect(nav.getByRole('button', { name: 'Önceki sayfa' })).toBeDisabled();
  const next = nav.getByRole('button', { name: 'Sonraki sayfa' });
  await next.click();
  await next.click();
  await expect(page.getByTestId('state')).toHaveText('page 3, size 25');
  await expect(nav).toContainText('Sayfa 3');
  await expect(next).toBeDisabled();
});

test('Tooltip: focus shows at once, Escape hides, hover shows after delay and stays over the tooltip, no double reading', async ({ page }) => {
  await page.goto(story('overlays-tooltip--icon-buttons'));
  const print = page.getByRole('button', { name: 'Yazdır' });
  await print.focus();
  const tip = page.getByRole('tooltip', { name: 'Yazdır (⌘P)' });
  await expect(tip).toBeVisible();
  await expect(print).toHaveAccessibleDescription('Yazdır (⌘P)');
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();

  const exportBtn = page.getByRole('button', { name: "Excel'e aktar" });
  await expect(exportBtn).not.toHaveAttribute('aria-describedby');
  await exportBtn.hover();
  const exportTip = page.getByRole('tooltip').filter({ hasText: "Excel'e aktar" });
  await expect(exportTip).toBeVisible();
  await exportTip.hover();
  await expect(exportTip).toBeVisible();
  await page.mouse.move(600, 400);
  await expect(exportTip).toBeHidden();
});

test('FileUpload: button picks files, type and size are checked, list shows progress, errors and remove', async ({ page }) => {
  await page.goto(story('forms-fileupload--default'));
  const input = page.getByLabel('e-Fatura XML');
  await expect(page.getByRole('progressbar', { name: 'FŞ-2026-0143.xml' })).toHaveAttribute('aria-valuenow', '42');
  await expect(page.getByText('UBL şemasına uymuyor')).toBeVisible();
  await input.setInputFiles([
    { name: 'yeni.xml', mimeType: 'application/xml', buffer: Buffer.from('<Invoice/>') },
    { name: 'resim.png', mimeType: 'image/png', buffer: Buffer.from('x') },
    { name: 'buyuk.xml', mimeType: 'application/xml', buffer: Buffer.alloc(3 * 1024 * 1024) },
  ]);
  await expect(page.getByRole('alert')).toContainText('resim.png: bu dosya türü kabul edilmiyor');
  await expect(page.getByRole('alert')).toContainText('buyuk.xml: 2,0 MB sınırını aşıyor');
  await expect(page.getByText('yeni.xml')).toBeVisible();
  await page.getByRole('button', { name: 'Kaldır: FŞ-2026-0144.xml' }).click();
  await expect(page.getByText('FŞ-2026-0144.xml')).toHaveCount(0);
  await input.focus();
  await expect(input).toBeFocused();
});

test('DatePicker: ref focuses the input; size touch makes the field and calendar button 44 px', async ({ page }) => {
  await page.goto(story('forms-datepicker--touch-and-ref'));
  const input = page.getByRole('textbox', { name: 'Tahsilat tarihi' });
  await page.getByRole('button', { name: 'Hatalı alana git' }).click();
  await expect(input).toBeFocused();
  const box = await input.boundingBox();
  expect(Math.round(box.height)).toBe(44);
  const button = await page.getByRole('button', { name: 'Takvimi aç' }).boundingBox();
  expect(Math.round(button.width)).toBe(44);
  expect(Math.round(button.height)).toBe(44);
});

test.describe('DatePicker on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true });
  test('the 28 px calendar button takes taps 8 px outside it', async ({ page, browserName }) => {
    test.skip(browserName === 'firefox', 'Firefox has no mobile emulation');
    await page.goto(story('forms-datepicker--default'));
    const button = page.getByRole('button', { name: 'Takvimi aç' });
    const b = await button.boundingBox();
    expect(Math.round(b.width)).toBe(28);
    const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('button')?.getAttribute('aria-label') ?? null, [b.x + b.width / 2, b.y + b.height + 6]);
    expect(hit).toBe('Takvimi aç');
  });
});

test('Menu: keyboard opens on the first item, arrows wrap and skip disabled, letters jump, Enter picks and returns focus', async ({ page }) => {
  await page.goto(story('navigation-menu--default'));
  const button = page.getByRole('button', { name: 'Diğer işlemler' });
  await button.focus();
  await page.keyboard.press('ArrowDown');
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('menuitem', { name: 'Kopyala' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Yazdır' })).toBeFocused(); // disabled "E-posta" skipped
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Kopyala' })).toBeFocused(); // wraps
  await page.keyboard.press('End');
  await expect(page.getByRole('menuitem', { name: 'İptal et' })).toBeFocused();
  await page.keyboard.press('p');
  await expect(page.getByRole('menuitem', { name: 'PDF indir' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
  await expect(page.getByTestId('last')).toHaveText('PDF indir');
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('menuitem', { name: 'İptal et' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
  await button.click();
  await expect(menu).toBeVisible();
  await page.mouse.click(400, 240);
  await expect(menu).toBeHidden();
});

test('Menu: a choice opens on the checked item, items are radio items, picking switches', async ({ page }) => {
  await page.goto(story('navigation-menu--company-switcher'));
  const button = page.getByRole('button', { name: 'Şirket: Agota Tekstil A.Ş.' });
  await button.press('Enter');
  await expect(page.getByRole('menuitemradio', { name: 'Agota Tekstil A.Ş.' })).toBeFocused();
  await expect(page.getByRole('menuitemradio', { name: 'Agota Tekstil A.Ş.' })).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('menuitemradio', { name: 'Ege İplik Sanayi' }).click();
  await expect(page.getByRole('button', { name: 'Şirket: Ege İplik Sanayi' })).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.getByRole('menuitemradio', { name: 'Ege İplik Sanayi' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('menu')).toBeHidden();
});

test('Menu: icon overflow menu is named by its label and opens at the end edge', async ({ page }) => {
  await page.goto(story('navigation-menu--overflow'));
  const button = page.getByRole('button', { name: 'Diğer işlemler' });
  await button.press('Enter');
  await expect(page.getByRole('menuitem', { name: 'Ekstre gönder' })).toBeFocused();
  const b = await button.boundingBox();
  const m = await page.getByRole('menu').boundingBox();
  expect(Math.round(m.x + m.width)).toBe(Math.round(b.x + b.width));
  expect(Math.round(b.width)).toBe(Math.round(b.height));
});

test('Menu: href items are links in the menu; Enter and Space follow them, a disabled one stays a button', async ({ page }) => {
  await page.goto(story('navigation-menu--with-links'));
  const button = page.getByRole('button', { name: 'Cari işlemleri' });
  await button.press('Enter');
  const statement = page.getByRole('menuitem', { name: 'Ekstre' });
  await expect(statement).toBeFocused();
  await expect(statement).toHaveAttribute('href', '/cari/12/ekstre');
  expect(await statement.evaluate((el) => el.tagName)).toBe('A');
  expect(await page.getByRole('menuitem', { name: 'Arşiv' }).evaluate((el) => el.tagName)).toBe('BUTTON');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Space');
  await expect(page.getByRole('menu')).toBeHidden();
  await expect(page.getByTestId('went')).toHaveText('/cari/12/faturalar');
  await expect(button).toBeFocused();
  await button.press('Enter');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('went')).toHaveText('/cari/12/ekstre');
});
