import { forwardRef, useId, type ReactNode } from 'react';
import { Button } from './Button.js';
import { cn } from './cn.js';
import { DatePicker } from './DatePicker.js';
import { dateRangePreset, type DateRange, type DateRangePreset } from './dates.js';
import { useLocale } from './locale.js';

export interface DateRangePickerProps {
  /** Group label, e.g. "Dönem". */
  legend: ReactNode;
  value: DateRange;
  onValueChange: (range: DateRange) => void;
  /** Quick ranges shown as buttons. Default: this month, last month, this quarter, this year. `[]` hides them. */
  presets?: DateRangePreset[];
  /** Earliest and latest ISO dates. */
  min?: string;
  max?: string;
  /** Form field names for the two dates. */
  name?: { from: string; to: string };
  /** `touch`: 44 px fields and calendar buttons, as on DatePicker. */
  size?: 'default' | 'touch';
  className?: string;
}

/** Start and end date with report presets. The end cannot be before the start. `ref` reaches the start date's input. */
export const DateRangePicker = forwardRef<HTMLInputElement, DateRangePickerProps>(function DateRangePicker({
  legend,
  value,
  onValueChange,
  presets = ['thisMonth', 'lastMonth', 'thisQuarter', 'thisYear'],
  min,
  max,
  name,
  size,
  className,
}, ref) {
  const { messages } = useLocale();
  const id = useId();
  const field = (key: 'from' | 'to') => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${id}-${key}`} className="text-label font-medium text-foreground">
        {messages[key === 'from' ? 'rangeFrom' : 'rangeTo']}
      </label>
      <DatePicker
        ref={key === 'from' ? ref : undefined}
        size={size}
        id={`${id}-${key}`}
        name={name?.[key]}
        value={value[key]}
        min={key === 'to' ? (value.from ?? min) : min}
        max={key === 'from' ? (value.to ?? max) : max}
        onValueChange={(v) => onValueChange({ ...value, [key]: v })}
      />
    </div>
  );
  return (
    <fieldset className={cn('flex flex-col gap-2', className)}>
      <legend className="mb-1.5 text-label font-medium text-foreground">{legend}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {field('from')}
        {field('to')}
      </div>
      {presets.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {presets.map((p) => {
            const r = dateRangePreset(p);
            const on = r.from === value.from && r.to === value.to;
            return (
              <Button key={p} size="sm" variant={on ? 'secondary' : 'ghost'} aria-pressed={on} onClick={() => onValueChange(r)}>
                {messages[p]}
              </Button>
            );
          })}
        </div>
      )}
    </fieldset>
  );
});
