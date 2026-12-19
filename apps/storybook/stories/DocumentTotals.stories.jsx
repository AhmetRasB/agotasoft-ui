import { ActionBar, Button, DataTable, DocumentTotals, PageHeader, StatusChip } from '@agotasoft/ui';

export default { title: 'Core/DocumentTotals', component: DocumentTotals };

const totals = {
  lines: [
    { label: 'Ara toplam', value: '110000.00' },
    { label: 'KDV (%20)', value: '22000.00' },
    { label: 'Tevkifat (5/10)', value: '-11000.00' },
  ],
  total: { label: 'Genel toplam', value: '121000.00' },
};

/** Under the document lines, right-aligned. */
export const Default = {
  render: () => (
    <div className="max-w-3xl">
      <DocumentTotals data-testid="totals" {...totals} />
    </div>
  ),
};

const lines = Array.from({ length: 18 }, (_, i) => ({ id: String(i + 1), item: `Örnek ürün ${i + 1}`, qty: (i % 5) + 1, price: 1000 + i * 250 }));
const lineColumns = [
  { id: 'item', header: 'Ürün / hizmet', value: (r) => r.item },
  { id: 'qty', header: 'Miktar', type: 'number', value: (r) => r.qty, width: 96 },
  { id: 'price', header: 'Birim fiyat', type: 'money', value: (r) => r.price, width: 140 },
  { id: 'amount', header: 'Tutar', type: 'money', value: (r) => r.qty * r.price, width: 140 },
];

/**
 * Invoice form in a 520 px app panel that scrolls: actions in the PageHeader, the totals stay at the bottom while the
 * lines scroll. On phones the ActionBar repeats the actions at the very bottom (shown here with `mobileOnly={false}`).
 */
export const StickyInForm = {
  render: () => (
    <div data-testid="panel" className="flex h-[520px] max-w-3xl flex-col overflow-auto">
      <form id="invoice-form" className="flex flex-col gap-3 p-4" onSubmit={(e) => e.preventDefault()}>
        <PageHeader
          level={2}
          breadcrumbs={[{ label: 'Satış faturaları', href: '#' }]}
          title="Yeni satış faturası"
          status={<StatusChip status="idle">Taslak kaydedildi 12:41</StatusChip>}
          actions={
            <>
              <Button type="button" variant="secondary">Kaydet</Button>
              <Button type="submit">GİB'e gönder</Button>
            </>
          }
        />
        <DataTable caption="Fatura satırları" captionHidden columns={lineColumns} rows={lines} rowId={(r) => r.id} />
        <DocumentTotals data-testid="totals" sticky className="bottom-16" {...totals} />
      </form>
      <ActionBar data-testid="actions" mobileOnly={false}>
        <Button type="button" variant="secondary">Kaydet</Button>
        <Button type="submit" form="invoice-form">GİB'e gönder</Button>
      </ActionBar>
    </div>
  ),
};
