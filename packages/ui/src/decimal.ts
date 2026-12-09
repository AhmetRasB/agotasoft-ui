// Exact decimal strings ("12345678901234567.89") for amounts that must not pass through a float.
// Intl.NumberFormat formats such strings exactly (supported in every browser in browserslist).

/** A number, or a canonical decimal string: optional minus, digits, optional `.` and digits. */
export type DecimalValue = number | string;

const DECIMAL = /^-?\d+(\.\d+)?$/;

export const isDecimalString = (v: unknown): v is string => typeof v === 'string' && DECIMAL.test(v);

/** True for numbers below zero and decimal strings with a minus and a non-zero digit. */
export const isNegative = (v: DecimalValue) => (typeof v === 'number' ? v < 0 : v.startsWith('-') && /[1-9]/.test(v));

/** Scaled integer: "−12.5" at scale 2 → -1250n. Numbers are rounded to cents first, as before. */
function scaled(v: DecimalValue, scale: number): bigint {
  if (typeof v === 'number') return BigInt(Math.round(v * 100)) * 10n ** BigInt(scale - 2);
  const neg = v.startsWith('-');
  const [int, frac = ''] = (neg ? v.slice(1) : v).split('.');
  const n = BigInt(int + frac.padEnd(scale, '0'));
  return neg ? -n : n;
}

const scaleOf = (values: DecimalValue[]) => Math.max(2, ...values.map((v) => (typeof v === 'string' ? (v.split('.')[1]?.length ?? 0) : 2)));

function unscale(n: bigint, scale: number): string {
  const neg = n < 0n;
  const digits = (neg ? -n : n).toString().padStart(scale + 1, '0');
  return `${neg ? '-' : ''}${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
}

/** Exact sum as a decimal string. */
export function addDecimals(values: DecimalValue[]): string {
  const scale = scaleOf(values);
  return unscale(values.reduce((s, v) => s + scaled(v, scale), 0n), scale);
}

/** Exact comparison of numbers and decimal strings. */
export function compareDecimals(a: DecimalValue, b: DecimalValue): number {
  const scale = scaleOf([a, b]);
  const d = scaled(a, scale) - scaled(b, scale);
  return d < 0n ? -1 : d > 0n ? 1 : 0;
}
