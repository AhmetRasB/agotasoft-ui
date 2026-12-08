import { KpiCard, Money } from '@agotasoft/ui';

export default { title: 'Core/KpiCard', component: KpiCard };

export const Grid = {
  render: () => (
    <div className="grid max-w-3xl grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
      <KpiCard label="Revenue this month" value={<Money value={1284500} cents={false} />} delta={0.124} hint="vs November" />
      <KpiCard label="Overdue receivables" value={<Money value={96300} cents={false} />} delta={0.08} goodWhen="down" hint="vs November" />
      <KpiCard label="Cash" value={<Money value={412750} cents={false} />} delta={-0.031} hint="vs last week" />
      <KpiCard label="Pending approvals" value="14" />
    </div>
  ),
};
