import { FileX } from 'lucide-react';
import { Code, DataTable, EmptyState, StatusChip, formatDate } from '@agotasoft/ui';
import { invoices, statusLabel } from './data/invoices.js';

export default { title: 'Core/DataTable', component: DataTable };

const columns = [
  { id: 'id', header: 'Invoice', value: (r) => r.id, cell: (r) => <Code>{r.id}</Code>, sortable: true },
  { id: 'customer', header: 'Customer', value: (r) => r.customer, sortable: true },
  { id: 'date', header: 'Date', type: 'date', value: (r) => new Date(r.date), cell: (r) => formatDate(r.date, { timeZone: 'Europe/Istanbul' }), sortable: true },
  { id: 'status', header: 'Status', value: (r) => statusLabel[r.status], cell: (r) => <StatusChip status={r.status}>{statusLabel[r.status]}</StatusChip> },
  { id: 'amount', header: 'Amount', type: 'money', value: (r) => r.amount, sortable: true, total: true },
];

export const Default = {
  render: () => (
    <DataTable className="max-w-4xl" caption="Sales invoices" columns={columns} rows={invoices} rowId={(r) => r.id} totalLabel="Total" />
  ),
};

export const Empty = {
  render: () => (
    <DataTable
      className="max-w-4xl"
      caption="Sales invoices"
      captionHidden
      columns={columns}
      rows={[]}
      rowId={(r) => r.id}
      empty={<EmptyState icon={<FileX />} title="No invoices match the filters" description="Clear the filters to see all invoices." />}
    />
  ),
};
