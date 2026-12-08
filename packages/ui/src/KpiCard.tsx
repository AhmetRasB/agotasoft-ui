import type { HTMLAttributes, ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from './cn.js';
import { formatPercent } from './format.js';
import { useLocale } from './locale.js';

export interface KpiCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  label: ReactNode;
  /** Pre-formatted value, e.g. `<Money value={x} cents={false} />` (no cents on KPI cards, D7). */
  value: ReactNode;
  /** Change as a ratio (0.124 = +%12,4). */
  delta?: number;
  /** Which direction is good; colors the delta. Default `up`. */
  goodWhen?: 'up' | 'down';
  /** Context for the delta, e.g. "vs last month". */
  hint?: ReactNode;
}

/** Headline number card: bordered, no shadow (D12). */
export function KpiCard({ label, value, delta, goodWhen = 'up', hint, className, ...props }: KpiCardProps) {
  const { locale } = useLocale();
  const good = delta === undefined || delta === 0 ? undefined : (delta > 0) === (goodWhen === 'up');
  const Trend = delta !== undefined && delta < 0 ? TrendingDown : TrendingUp;
  return (
    <div className={cn('flex flex-col gap-1 rounded-card border border-border bg-card p-4', className)} {...props}>
      <div className="text-label font-medium text-muted-foreground">{label}</div>
      <div className="text-kpi font-semibold tabular-nums text-card-foreground">{value}</div>
      {(delta !== undefined || hint) && (
        <div className="flex items-center gap-1.5 text-label text-muted-foreground">
          {delta !== undefined && (
            <span
              className={cn(
                'inline-flex items-center gap-1 font-medium tabular-nums',
                good === true && 'text-success-fg',
                good === false && 'text-danger-fg',
              )}
            >
              {delta !== 0 && <Trend aria-hidden className="size-3.5" strokeWidth={1.5} />}
              {formatPercent(delta, { sign: true, locale })}
            </span>
          )}
          {hint && <span>{hint}</span>}
        </div>
      )}
    </div>
  );
}
