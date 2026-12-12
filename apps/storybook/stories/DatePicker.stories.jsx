import { useRef, useState } from 'react';
import { Button, DatePicker, DateRangePicker, FormField } from '@agotasoft/ui';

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

function TouchAndRefDemo() {
  const [value, setValue] = useState(null);
  const ref = useRef(null);
  return (
    <div className="flex max-w-xs flex-col gap-3 pb-96">
      <FormField label="Tahsilat tarihi" hint="Saha ekranı: 44 px alan ve takvim düğmesi">
        <DatePicker ref={ref} size="touch" value={value} onValueChange={setValue} />
      </FormField>
      <Button variant="secondary" onClick={() => ref.current?.focus()}>Hatalı alana git</Button>
    </div>
  );
}

/** `size="touch"` for field and kiosk screens; `ref` reaches the input, as form libraries need to focus an invalid date. */
export const TouchAndRef = { render: () => <TouchAndRefDemo /> };
