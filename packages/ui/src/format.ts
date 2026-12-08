// Turkish-first formatters (ADR-0001 D7, D8): ₺1.234,56, −₺1.234,56 (U+2212, no parentheses), 05.12.2026 14:32.
const MINUS = '−';
const LOCALE = 'tr-TR';

export interface MoneyOptions {
  /** ISO 4217 code. Default `TRY`. */
  currency?: string;
  /** Show cents. Default `true`; KPI cards pass `false` (D7). */
  cents?: boolean;
}

/** Replaces the locale's hyphen-minus with a real minus sign (U+2212). */
function withMinus(parts: Intl.NumberFormatPart[]): string {
  return parts.map((p) => (p.type === 'minusSign' ? MINUS : p.value)).join('');
}

/** `1234.56` → `₺1.234,56`; `-1234.56` → `−₺1.234,56`. */
export function formatMoney(value: number, { currency = 'TRY', cents = true }: MoneyOptions = {}): string {
  const digits = cents ? 2 : 0;
  const fmt = new Intl.NumberFormat(LOCALE, { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits });
  return withMinus(fmt.formatToParts(value === 0 ? 0 : value));
}

/** `1234.5` → `1.234,5`; negative values use U+2212. */
export function formatNumber(value: number, { digits }: { digits?: number } = {}): string {
  const fmt = new Intl.NumberFormat(LOCALE, digits === undefined ? {} : { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return withMinus(fmt.formatToParts(value === 0 ? 0 : value));
}

/** Ratio to percent: `0.124` → `%12,4`; with `sign: true` → `+%12,4` / `−%3,1`. */
export function formatPercent(ratio: number, { digits = 1, sign = false }: { digits?: number; sign?: boolean } = {}): string {
  const fmt = new Intl.NumberFormat(LOCALE, {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    signDisplay: sign ? 'exceptZero' : 'auto',
  });
  return withMinus(fmt.formatToParts(ratio === 0 ? 0 : ratio));
}

export interface DateOptions {
  /** IANA time zone, e.g. `Europe/Istanbul`. Default: the runtime's zone. */
  timeZone?: string;
}

const toDate = (d: Date | string | number) => (d instanceof Date ? d : new Date(d));

/** `05.12.2026` */
export function formatDate(date: Date | string | number, { timeZone }: DateOptions = {}): string {
  return new Intl.DateTimeFormat(LOCALE, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone }).format(toDate(date));
}

/** `05.12.2026 14:32` */
export function formatDateTime(date: Date | string | number, { timeZone }: DateOptions = {}): string {
  const parts = new Intl.DateTimeFormat(LOCALE, {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone,
  }).formatToParts(toDate(date));
  const get = (t: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('day')}.${get('month')}.${get('year')} ${get('hour')}:${get('minute')}`;
}

/** Lower-cases with Turkish rules and strips diacritics, for lenient search ("satis" matches "Satış", "i" matches "ı"). */
export function searchKey(text: string): string {
  return text.toLocaleLowerCase(LOCALE).replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '');
}

/** Turkish collation for sorting (numeric-aware: "Fatura 2" < "Fatura 10"). */
export const collator = new Intl.Collator(LOCALE, { numeric: true, sensitivity: 'base' });
