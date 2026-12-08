// Calendar dates as ISO strings (`2026-12-05`): no time, no time zone, safe to compare as strings.
const LOCALE = 'tr-TR';

export interface DateRange {
  /** ISO date `YYYY-MM-DD`, or null when open. */
  from: string | null;
  to: string | null;
}

export type DateRangePreset = 'thisMonth' | 'lastMonth' | 'thisQuarter' | 'lastQuarter' | 'thisYear' | 'lastYear';

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

export const toIso = (y: number, m: number, d: number) => `${pad(y, 4)}-${pad(m)}-${pad(d)}`;

/** `2026-12-05` → UTC Date at midnight, or null when not a real day. */
export function isoToDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!));
  return d.getUTCDate() === +m[3]! && d.getUTCMonth() === +m[2]! - 1 ? d : null;
}

export const dateToIso = (d: Date) => toIso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());

export function addDays(iso: string, n: number): string {
  const d = isoToDate(iso)!;
  d.setUTCDate(d.getUTCDate() + n);
  return dateToIso(d);
}

/** Adds months, keeping the day where possible (31 Jan + 1 month → 28/29 Feb). */
export function addMonths(iso: string, n: number): string {
  const d = isoToDate(iso)!;
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return dateToIso(d);
}

/** Today in the user's time zone. */
export function todayIso(now = new Date()): string {
  return toIso(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** ISO date in the locale's short format: `05.12.2026` (tr-TR), `12/05/2026` (en-US). */
export function formatIsoDate(iso: string, locale = LOCALE): string {
  const d = isoToDate(iso);
  return d ? new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(d) : '';
}

/** Day, month, year order of the locale's short date. */
function order(locale: string): Array<'day' | 'month' | 'year'> {
  const parts = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(new Date(2026, 11, 5));
  return parts.map((p) => p.type).filter((t): t is 'day' | 'month' | 'year' => t === 'day' || t === 'month' || t === 'year');
}

/**
 * Typed date to ISO, in the locale's order. Accepts `5.12.2026`, `05/12/26`, `05122026`, `051226`.
 * Two-digit years are 20xx. Returns null for anything that is not a real day.
 */
export function parseDateInput(text: string, locale = LOCALE): string | null {
  const t = text.trim();
  let nums = t.split(/\D+/).filter(Boolean);
  if (nums.length === 1 && (nums[0]!.length === 8 || nums[0]!.length === 6)) {
    const s = nums[0]!;
    const yearFirst = order(locale)[0] === 'year';
    const yl = s.length - 4;
    nums = yearFirst ? [s.slice(0, yl + 2), s.slice(yl + 2, yl + 4), s.slice(yl + 4)] : [s.slice(0, 2), s.slice(2, 4), s.slice(4)];
  }
  if (nums.length !== 3) return null;
  const o = order(locale);
  const v: Record<string, number> = {};
  o.forEach((k, i) => (v[k] = Number(nums[i])));
  let y = v.year!;
  const yearText = nums[o.indexOf('year')]!;
  if (yearText.length === 2) y += 2000;
  else if (yearText.length !== 4) return null;
  const iso = toIso(y, v.month!, v.day!);
  return isoToDate(iso) ? iso : null;
}

/** Common report periods relative to `today`: this/last month, quarter, year. */
export function dateRangePreset(preset: DateRangePreset, today = todayIso()): DateRange {
  const [y, m] = today.split('-').map(Number) as [number, number];
  const monthEnd = (yy: number, mm: number) => dateToIso(new Date(Date.UTC(yy, mm, 0)));
  const q = Math.floor((m - 1) / 3);
  switch (preset) {
    case 'thisMonth':
      return { from: toIso(y, m, 1), to: monthEnd(y, m) };
    case 'lastMonth': {
      const from = addMonths(toIso(y, m, 1), -1);
      return { from, to: monthEnd(+from.slice(0, 4), +from.slice(5, 7)) };
    }
    case 'thisQuarter':
      return { from: toIso(y, q * 3 + 1, 1), to: monthEnd(y, q * 3 + 3) };
    case 'lastQuarter': {
      const from = addMonths(toIso(y, q * 3 + 1, 1), -3);
      return { from, to: monthEnd(+from.slice(0, 4), +from.slice(5, 7) + 2) };
    }
    case 'thisYear':
      return { from: toIso(y, 1, 1), to: toIso(y, 12, 31) };
    case 'lastYear':
      return { from: toIso(y - 1, 1, 1), to: toIso(y - 1, 12, 31) };
  }
}
