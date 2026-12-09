// Turkish-first formatters (ADR-0001 D7, D8): ₺1.234,56, −₺1.234,56 (U+2212, no parentheses), 05.12.2026 14:32.
// Every formatter takes an optional `locale` (RFC-0001); the default is tr-TR.
import type { DecimalValue } from './decimal.js';

const MINUS = '−';
const LOCALE = 'tr-TR';

export interface LocaleOption {
  /** BCP 47 tag. Default `tr-TR`. Components pass the `LocaleProvider` locale. */
  locale?: string;
}

export interface MoneyOptions extends LocaleOption {
  /** ISO 4217 code. Default `TRY`. */
  currency?: string;
  /** Show cents. Default `true`; KPI cards pass `false` (D7). */
  cents?: boolean;
}

/** Replaces the locale's hyphen-minus with a real minus sign (U+2212). */
function withMinus(parts: Intl.NumberFormatPart[]): string {
  return parts.map((p) => (p.type === 'minusSign' ? MINUS : p.value)).join('');
}

/**
 * `1234.56` → `₺1.234,56`; `-1234.56` → `−₺1.234,56`.
 * Takes a decimal string too (`"12345678901234567.89"`), formatted exactly: pass amounts from the API as strings
 * when they can exceed 15 significant digits. Amounts that round to zero never show a minus.
 */
export function formatMoney(value: DecimalValue, { currency = 'TRY', cents = true, locale = LOCALE }: MoneyOptions = {}): string {
  const digits = cents ? 2 : 0;
  const fmt = new Intl.NumberFormat(locale, {
    style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: 'negative',
  });
  return withMinus(fmt.formatToParts(value as number)); // strings are exact decimals (Intl.NumberFormat v3)
}

/** `1234.5` → `1.234,5`; negative values use U+2212. Takes a decimal string too, formatted exactly. */
export function formatNumber(value: DecimalValue, { digits, locale = LOCALE }: { digits?: number } & LocaleOption = {}): string {
  const fmt = new Intl.NumberFormat(locale, {
    ...(digits === undefined ? { maximumFractionDigits: typeof value === 'string' ? 20 : 3 } : { minimumFractionDigits: digits, maximumFractionDigits: digits }),
    signDisplay: 'negative',
  });
  return withMinus(fmt.formatToParts(value as number));
}

/** Ratio to percent: `0.124` → `%12,4`; with `sign: true` → `+%12,4` / `−%3,1`. */
export function formatPercent(ratio: number, { digits = 1, sign = false, locale = LOCALE }: { digits?: number; sign?: boolean } & LocaleOption = {}): string {
  const fmt = new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    signDisplay: sign ? 'exceptZero' : 'auto',
  });
  return withMinus(fmt.formatToParts(ratio === 0 ? 0 : ratio));
}

export interface DateOptions extends LocaleOption {
  /** IANA time zone, e.g. `Europe/Istanbul`. Default: the runtime's zone. */
  timeZone?: string;
}

const isTurkish = (locale: string) => locale.toLowerCase().split('-')[0] === 'tr';

const toDate = (d: Date | string | number) => (d instanceof Date ? d : new Date(d));

/** `05.12.2026` */
export function formatDate(date: Date | string | number, { timeZone, locale = LOCALE }: DateOptions = {}): string {
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone }).format(toDate(date));
}

/** `05.12.2026 14:32`; other locales use their own order and separators. */
export function formatDateTime(date: Date | string | number, { timeZone, locale = LOCALE }: DateOptions = {}): string {
  const fmt = new Intl.DateTimeFormat(locale, {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone,
  });
  if (!isTurkish(locale)) return fmt.format(toDate(date));
  const parts = fmt.formatToParts(toDate(date));
  const get = (t: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('day')}.${get('month')}.${get('year')} ${get('hour')}:${get('minute')}`;
}

/** Lower-cases with Turkish rules and strips diacritics, for lenient search ("satis" matches "Satış", "i" matches "ı"). */
export function searchKey(text: string, locale: string = LOCALE): string {
  return text.toLocaleLowerCase(locale).replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '');
}

/** Turkish collation for sorting (numeric-aware: "Fatura 2" < "Fatura 10"). */
export const collator = new Intl.Collator(LOCALE, { numeric: true, sensitivity: 'base' });

const collators = new Map<string, Intl.Collator>([[LOCALE, collator]]);

/** Numeric-aware collator for a locale; cached. `getCollator()` is the Turkish `collator`. */
export function getCollator(locale: string = LOCALE): Intl.Collator {
  let c = collators.get(locale);
  if (!c) collators.set(locale, (c = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })));
  return c;
}
