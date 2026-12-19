import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn.js';
import { isDecimalString, type DecimalValue } from './decimal.js';
import { formatMoney } from './format.js';
import { useLocale } from './locale.js';

export interface TotalLine {
  label: ReactNode;
  /** A number or decimal string is shown as money (`₺110.000,00`, negatives with U+2212); other nodes as they are. */
  value: DecimalValue | ReactNode;
}

export interface DocumentTotalsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Lines above the grand total: Ara toplam, İskonto, KDV (%20), Tevkifat (5/10). */
  lines?: TotalLine[];
  /** The grand total (Genel toplam), shown larger under a rule. */
  total: TotalLine;
  /** ISO currency of numeric values. Default TRY. */
  currency?: string;
  /** Stays at the bottom of the scrolling page or panel while the lines above are edited. */
  sticky?: boolean;
  /** Group name for screen readers. Default from `LocaleProvider` (`Belge toplamları`). */
  label?: string;
}

/** Totals of an invoice, order or receipt: lines and a grand total, right-aligned under the document lines. */
export function DocumentTotals({ lines = [], total, currency, sticky = false, label, className, ...props }: DocumentTotalsProps) {
  const { locale, messages } = useLocale();
  const show = (v: TotalLine['value']) =>
    typeof v === 'number' || isDecimalString(v) ? formatMoney(v as DecimalValue, { currency, locale }) : v;
  return (
    <div
      role="group"
      aria-label={label ?? messages.documentTotals}
      {...props}
      className={cn('ml-auto w-full max-w-sm rounded-card border border-border bg-card p-4', sticky && 'sticky bottom-0 z-10', className)}
    >
      <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1.5 text-body">
        {lines.map((l, i) => (
          <div key={i} className="contents">
            <dt className="text-muted-foreground">{l.label}</dt>
            <dd className="text-right whitespace-nowrap tabular-nums">{show(l.value)}</dd>
          </div>
        ))}
        <div className={cn('col-span-2 grid grid-cols-subgrid text-section font-semibold', lines.length > 0 && 'mt-1 border-t border-border pt-2.5')}>
          <dt>{total.label}</dt>
          <dd className="text-right whitespace-nowrap tabular-nums">{show(total.value)}</dd>
        </div>
      </dl>
    </div>
  );
}
