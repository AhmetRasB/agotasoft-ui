import { KpiCard, Money, Skeleton } from '@agotasoft/ui';

// A KPI card while its number loads: same size as the real card, announced once.
export function RevenueCard({ value }: { value?: number }) {
  if (value === undefined)
    return (
      <div className="flex flex-col gap-3 rounded-card border border-border bg-card p-4">
        <Skeleton className="h-3.5 w-24" label />
        <Skeleton className="h-8 w-40" />
      </div>
    );
  return <KpiCard label="Bu ay ciro" value={<Money value={value} cents={false} />} />;
}
