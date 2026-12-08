import { Banner, Button, Code, DataTable, EmptyState, KpiCard, Money, type Column } from '@agotasoft/ui';
import { CheckCircle2 } from 'lucide-react';
import { INVOICES, type Invoice } from './data';

// Recipe: dashboard. KPI row (no cents), one banner for what needs attention, then the list behind it.
export function Dashboard({ invoices = INVOICES }: { invoices?: Invoice[] }) {
  const overdue = invoices.filter((i) => i.status === 'overdue');
  const columns: Column<Invoice>[] = [
    { id: 'number', header: 'Belge no', value: (r) => r.number, cell: (r) => <Code>{r.number}</Code> },
    { id: 'party', header: 'Cari', value: (r) => r.party, sortable: true },
    { id: 'due', header: 'Vade', value: (r) => r.dueDate, type: 'date', sortable: true },
    { id: 'total', header: 'Tutar', value: (r) => r.total, type: 'money', sortable: true, total: true },
  ];

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-page font-semibold">Pano</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Bu ay ciro" value={<Money value={482350} cents={false} />} delta={0.124} hint="geçen aya göre" />
        <KpiCard label="Açık alacak" value={<Money value={128400} cents={false} />} delta={-0.032} goodWhen="down" hint="geçen aya göre" />
        <KpiCard label="Vadesi geçen" value={<Money value={29995} cents={false} />} delta={0.08} goodWhen="down" hint="geçen aya göre" />
        <KpiCard label="Kasa ve banka" value={<Money value={356120} cents={false} />} />
      </div>

      {overdue.length > 0 && (
        <Banner
          tone="warning"
          title={`${overdue.length} faturanın vadesi geçti`}
          actions={
            <Button type="button" size="sm" variant="secondary">
              Hatırlatma gönder
            </Button>
          }
        >
          Tahsilat yapılmadıysa müşteriye hatırlatma gönderin.
        </Banner>
      )}

      <DataTable
        caption="Vadesi geçen faturalar"
        columns={columns}
        rows={overdue}
        rowId={(r) => r.id}
        defaultSort={{ id: 'due', dir: 'asc' }}
        empty={<EmptyState icon={<CheckCircle2 />} title="Vadesi geçen fatura yok" description="Tüm tahsilatlar zamanında." />}
      />
    </section>
  );
}
