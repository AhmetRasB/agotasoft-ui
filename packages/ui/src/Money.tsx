import type { HTMLAttributes } from 'react';
import { cn } from './cn.js';
import type { DecimalValue } from './decimal.js';
import { isNegative } from './decimal.js';
import { formatMoney, type MoneyOptions } from './format.js';
import { useLocale } from './locale.js';

export interface MoneyProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>, MoneyOptions {
  /** A number, or a decimal string (`"12345678901234567.89"`) for amounts that must stay exact. */
  value: DecimalValue;
}

/** An amount as `₺1.234,56` with tabular figures (D7). Negative amounts use U+2212, never parentheses. */
export function Money({ value, currency, cents, locale, className, ...props }: MoneyProps) {
  const ctx = useLocale();
  return (
    <span className={cn('whitespace-nowrap tabular-nums', className)} data-negative={isNegative(value) || undefined} {...props}>
      {formatMoney(value, { currency, cents, locale: locale ?? ctx.locale })}
    </span>
  );
}
