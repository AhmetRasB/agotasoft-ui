import { DataTable, Skeleton } from '@agotasoft/ui';

export default { title: 'Feedback/Skeleton', component: Skeleton };

export const Shapes = {
  render: () => (
    <div className="grid max-w-3xl gap-4 sm:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-3 rounded-card border border-border bg-card p-4">
          <Skeleton className="h-3.5 w-24" label={i === 0} />
          <Skeleton className="h-8 w-36" />
          <Skeleton lines={2} />
          <Skeleton />
        </div>
      ))}
    </div>
  ),
};

const columns = [
  { id: 'no', header: 'Belge no', value: (r) => r.no },
  { id: 'party', header: 'Cari', value: (r) => r.party },
  { id: 'total', header: 'Tutar', type: 'money', value: (r) => r.total, total: true },
];

export const TableLoading = {
  render: () => <DataTable className="max-w-3xl" caption="Satış faturaları" columns={columns} rows={[]} rowId={(r) => r.no} loading />,
};
