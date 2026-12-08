import { DataTable, Pagination, type Column } from '@agotasoft/ui';

type Row = { id: string; number: string; total: number };
const columns: Column<Row>[] = [
  { id: 'number', header: 'Belge no', value: (r) => r.number },
  { id: 'total', header: 'Tutar', type: 'money', value: (r) => r.total },
];

// Server-side list: page and size live in the URL; changing the size goes back to page 1.
export function InvoicePage({ rows, total, page, size, navigate }: { rows: Row[]; total: number; page: number; size: number; navigate: (q: { page: number; size: number }) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <DataTable caption="Satış faturaları" captionHidden columns={columns} rows={rows} rowId={(r) => r.id} />
      <Pagination
        page={page}
        pageSize={size}
        total={total}
        onPageChange={(p) => navigate({ page: p, size })}
        onPageSizeChange={(s) => navigate({ page: 1, size: s })}
      />
    </div>
  );
}
