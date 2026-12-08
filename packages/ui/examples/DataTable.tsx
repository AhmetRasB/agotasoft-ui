import { useState } from 'react';
import { Button, DataTable, EmptyState, StatusChip, type Column } from '@agotasoft/ui';

interface Invoice {
  id: string;
  number: string;
  party: string;
  date: string;
  total: number;
  paid: boolean;
}

const columns: Column<Invoice>[] = [
  // The number is a link, so keyboard users can open the row.
  { id: 'number', header: 'Belge no', value: (r) => r.number, cell: (r) => <a href={`/satis/faturalar/${r.id}`}>{r.number}</a>, sortable: true },
  { id: 'party', header: 'Cari', value: (r) => r.party, sortable: true },
  { id: 'date', header: 'Tarih', value: (r) => r.date, type: 'date', sortable: true },
  { id: 'status', header: 'Durum', value: (r) => (r.paid ? 'Ödendi' : 'Açık'), cell: (r) => <StatusChip status={r.paid ? 'success' : 'warning'}>{r.paid ? 'Ödendi' : 'Açık'}</StatusChip> },
  { id: 'total', header: 'Tutar', value: (r) => r.total, type: 'money', sortable: true, total: true },
];

export function Example({ rows }: { rows: Invoice[] }) {
  return (
    <DataTable
      caption="Satış faturaları"
      columns={columns}
      rows={rows}
      rowId={(r) => r.id}
      defaultSort={{ id: 'date', dir: 'desc' }}
      empty={<EmptyState title="Fatura bulunamadı" description="Filtreleri temizleyip tekrar deneyin." />}
    />
  );
}

// Selection with a bulk action. The page owns the selected ids; Space selects the focused row.
export function SelectableExample({ rows, send }: { rows: Invoice[]; send: (ids: string[]) => void }) {
  const [ids, setIds] = useState<string[]>([]);
  return (
    <DataTable
      caption="Açık faturalar"
      columns={columns}
      rows={rows}
      rowId={(r) => r.id}
      rowLabel={(r) => r.number}
      selectedIds={ids}
      onSelectionChange={setIds}
      bulkActions={
        <Button size="sm" variant="secondary" onClick={() => { send(ids); setIds([]); }}>
          Hatırlatma gönder
        </Button>
      }
    />
  );
}
