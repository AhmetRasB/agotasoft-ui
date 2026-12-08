import { Button, Code, DataTable, EmptyState, Money, Sheet, formatDate, toCsv, type Column } from '@agotasoft/ui';
import { Download, Plus } from 'lucide-react';
import { useState } from 'react';
import { INVOICES, type Invoice } from './data';
import { INVOICE_STATUS, InvoiceStatus } from './status';

// Recipe: list + filter + detail sheet + selection with a bulk action. The list keeps its filter, sort and selection
// while the sheet is open. Rows open with Enter; Space selects.
const FILTERS = [
  { id: 'all', label: 'Tümü' },
  { id: 'open', label: 'Açık' },
  { id: 'overdue', label: 'Gecikmiş' },
  { id: 'paid', label: 'Ödendi' },
] as const;

export function ListWithDetail({ invoices = INVOICES }: { invoices?: Invoice[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all');
  const [selected, setSelected] = useState<Invoice | null>(null);
  const [checked, setChecked] = useState<string[]>([]);
  const rows = filter === 'all' ? invoices : invoices.filter((i) => i.status === filter);

  const columns: Column<Invoice>[] = [
    {
      id: 'number',
      header: 'Belge no',
      value: (r) => r.number,
      sortable: true,
      // A real button in the row: keyboard and screen-reader users can open the detail.
      cell: (r) => (
        <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(r)}>
          <Code>{r.number}</Code>
        </Button>
      ),
    },
    { id: 'party', header: 'Cari', value: (r) => r.party, sortable: true },
    { id: 'date', header: 'Tarih', value: (r) => r.date, type: 'date', sortable: true },
    { id: 'status', header: 'Durum', value: (r) => INVOICE_STATUS[r.status].label, cell: (r) => <InvoiceStatus value={r.status} /> },
    { id: 'total', header: 'Tutar', value: (r) => r.total, type: 'money', sortable: true, total: true },
  ];

  function exportChecked() {
    const csv = toCsv(columns, invoices.filter((i) => checked.includes(i.id)));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'faturalar.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-page font-semibold">Satış faturaları</h1>
        <Button type="button">
          <Plus /> Fatura kes
        </Button>
      </header>

      <div role="group" aria-label="Duruma göre süz" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button key={f.id} type="button" size="sm" variant={filter === f.id ? 'secondary' : 'ghost'} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </Button>
        ))}
      </div>

      <DataTable
        caption="Satış faturaları"
        captionHidden
        columns={columns}
        rows={rows}
        rowId={(r) => r.id}
        defaultSort={{ id: 'date', dir: 'desc' }}
        onRowClick={setSelected}
        selectedIds={checked}
        onSelectionChange={setChecked}
        rowLabel={(r) => r.number}
        bulkActions={
          <Button type="button" size="sm" variant="secondary" onClick={exportChecked}>
            <Download /> Excel'e aktar
          </Button>
        }
        empty={
          <EmptyState
            title="Bu süzgece uyan fatura yok"
            description="Süzgeci kaldırıp tüm faturaları görün."
            action={
              <Button type="button" variant="secondary" onClick={() => setFilter('all')}>
                Süzgeci kaldır
              </Button>
            }
          />
        }
      />

      <Sheet
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
        title={selected?.number ?? ''}
        description={selected ? `${selected.party} · ${formatDate(selected.date)}` : undefined}
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setSelected(null)}>
              Kapat
            </Button>
            <Button type="button">Tahsilat ekle</Button>
          </>
        }
      >
        {selected && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-body">
            <dt className="text-muted-foreground">Durum</dt>
            <dd>
              <InvoiceStatus value={selected.status} />
            </dd>
            <dt className="text-muted-foreground">Vade</dt>
            <dd>{formatDate(selected.dueDate)}</dd>
            <dt className="text-muted-foreground">Tutar</dt>
            <dd>
              <Money value={selected.total} />
            </dd>
          </dl>
        )}
      </Sheet>
    </section>
  );
}
