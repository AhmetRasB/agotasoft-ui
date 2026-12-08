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

test('Sidebar: active page is marked and groups toggle', async ({ page }) => {
  await page.goto(story('core-sidebar--default'));
  await expect(page.getByRole('link', { name: 'Invoices' })).toHaveAttribute('aria-current', 'page');
  const sales = page.getByRole('button', { name: 'Sales' });
  await expect(sales).toHaveAttribute('aria-expanded', 'true');
  await sales.click();
  await expect(sales).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('link', { name: 'Invoices' })).toBeHidden();
});
