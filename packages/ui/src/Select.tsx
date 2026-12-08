import { forwardRef, type ReactNode, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from './cn.js';
import { CONTROL, useFieldProps } from './FormField.js';
import { useLocale } from './locale.js';

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Options; or pass `<option>` / `<optgroup>` children. */
  options?: SelectOption[];
  /** Empty first option. `true` uses the built-in text (`Seçin`); a string sets it; omit for none. */
  placeholder?: boolean | string;
}

/** Native select for short fixed lists (up to ~15 options). For long or searchable lists use Combobox (planned). */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ options, placeholder, className, children, ...rest }, ref) {
  const props = useFieldProps(rest);
  const { messages } = useLocale();
  const empty = placeholder === true ? messages.selectPlaceholder : placeholder || undefined;
  // Start on the empty option: a disabled (required) option is otherwise skipped and the first real one shows.
  const start = empty !== undefined && props.value === undefined && props.defaultValue === undefined ? { defaultValue: '' } : {};
  return (
    <div className={cn('relative', className)}>
      <select ref={ref} className={cn(CONTROL, 'h-(--control-h) appearance-none pr-8 pl-2.5')} {...start} {...props}>
        {empty !== undefined && (
          <option value="" disabled={props.required ? true : undefined}>
            {empty}
          </option>
        )}
        {options?.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
    </div>
  );
});
