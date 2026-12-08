import { useState } from 'react';
import { DatePicker, DateRangePicker, FormField } from '@agotasoft/ui';

export default { title: 'Forms/DatePicker', component: DatePicker };

function Single() {
  const [value, setValue] = useState('2026-12-05');
  return (
    <div className="flex max-w-xs flex-col gap-3 pb-96">
      <FormField label="Vade tarihi" hint="GG.AA.YYYY">
        <DatePicker value={value} onValueChange={setValue} min="2026-11-01" max="2027-06-30" name="due" />
      </FormField>
      <p className="text-label text-muted-foreground" data-testid="value">Değer: {value ?? '—'}</p>
    </div>
  );
}

export const Default = { render: () => <Single /> };

function Range() {
  const [range, setRange] = useState({ from: '2026-11-01', to: '2026-11-30' });
  return (
    <div className="flex max-w-xl flex-col gap-3 pb-96">
      <DateRangePicker legend="Dönem" value={range} onValueChange={setRange} />
      <p className="text-label text-muted-foreground" data-testid="range">{range.from ?? '—'} → {range.to ?? '—'}</p>
    </div>
  );
}

export const RangeWithPresets = { render: () => <Range /> };
