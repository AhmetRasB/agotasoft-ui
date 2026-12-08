import { useState } from 'react';
import { DateRangePicker, dateRangePreset, type DateRange } from '@agotasoft/ui';

// Report filter: starts on this month; presets apply immediately.
export function PeriodFilter({ onChange }: { onChange: (r: DateRange) => void }) {
  const [range, setRange] = useState<DateRange>(() => dateRangePreset('thisMonth'));
  return (
    <DateRangePicker
      legend="Dönem"
      value={range}
      onValueChange={(r) => {
        setRange(r);
        onChange(r);
      }}
      presets={['thisMonth', 'lastMonth', 'lastQuarter', 'lastYear']}
    />
  );
}
