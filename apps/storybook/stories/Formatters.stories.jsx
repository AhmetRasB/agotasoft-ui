import { Money, Code, formatDate, formatDateTime, formatPercent, formatNumber } from '@agotasoft/ui';

export default { title: 'Core/Formatters' };

const d = new Date('2026-12-05T11:32:00Z');

export const Samples = {
  render: () => (
    <dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-body">
      <dt className="text-muted-foreground">Money</dt><dd className="text-right"><Money value={1234.56} /></dd>
      <dt className="text-muted-foreground">Negative</dt><dd className="text-right"><Money value={-1234.56} /></dd>
      <dt className="text-muted-foreground">KPI (no cents)</dt><dd className="text-right"><Money value={1234567.89} cents={false} /></dd>
      <dt className="text-muted-foreground">Euro</dt><dd className="text-right"><Money value={980} currency="EUR" /></dd>
      <dt className="text-muted-foreground">Number</dt><dd className="text-right tabular-nums">{formatNumber(-12500.5)}</dd>
      <dt className="text-muted-foreground">Percent</dt><dd className="text-right tabular-nums">{formatPercent(0.124, { sign: true })}</dd>
      <dt className="text-muted-foreground">Date</dt><dd className="text-right tabular-nums">{formatDate(d, { timeZone: 'Europe/Istanbul' })}</dd>
      <dt className="text-muted-foreground">Date and time</dt><dd className="text-right tabular-nums">{formatDateTime(d, { timeZone: 'Europe/Istanbul' })}</dd>
      <dt className="text-muted-foreground">Code</dt><dd className="text-right"><Code>FŞ-2026-0142</Code></dd>
    </dl>
  ),
};
