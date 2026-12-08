import { collator, dateRangePreset, formatDate, formatDateTime, formatIsoDate, formatMoney, formatPercent, parseDateInput, searchKey } from '@agotasoft/ui';

const tz = { timeZone: 'Europe/Istanbul' };

export const examples = {
  money: formatMoney(-1234.56), // "−₺1.234,56"
  kpi: formatMoney(482350, { cents: false }), // "₺482.350"
  percent: formatPercent(0.124, { sign: true }), // "+%12,4"
  date: formatDate('2026-12-05T11:32:00Z', tz), // "05.12.2026"
  dateTime: formatDateTime('2026-12-05T11:32:00Z', tz), // "05.12.2026 14:32"
  sorted: ['Fatura 10', 'Fatura 2', 'Çek'].sort(collator.compare),
  english: formatMoney(-1234.56, { locale: 'en-US' }), // "−₺1,234.56"
  matches: searchKey('Satış Faturası').includes(searchKey('satis')), // true
  isoDate: formatIsoDate('2026-12-05'), // "05.12.2026"
  typed: parseDateInput('5.12.26'), // "2026-12-05"
  lastMonth: dateRangePreset('lastMonth', '2026-12-05'), // { from: "2026-11-01", to: "2026-11-30" }
};
