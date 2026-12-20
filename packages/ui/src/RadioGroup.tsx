import { useId, type FieldsetHTMLAttributes, type ReactNode } from 'react';
import { cn } from './cn.js';
import { FieldMessages } from './FormField.js';

export interface RadioOption {
  value: string;
  label: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange' | 'defaultValue'> {
  /** Question the options answer; rendered as the fieldset legend. */
  legend: ReactNode;
  /** Form field name shared by the options. */
  name: string;
  options: RadioOption[];
  /** Controlled value. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  orientation?: 'vertical' | 'horizontal';
}

/** One choice from 2–5 visible options. More options, or options that need search: Select or Combobox. */
export function RadioGroup({
  legend, name, options, value, defaultValue, onValueChange, hint, error, required, orientation = 'vertical', disabled, className, ...props
}: RadioGroupProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset aria-describedby={describedBy} disabled={disabled} className={cn('flex flex-col gap-1.5', className)} {...props}>
      <legend className="mb-1.5 text-label font-medium text-foreground">
        {legend}
        {required && (
          <span aria-hidden className="ml-0.5 text-danger-fg">
            *
          </span>
        )}
      </legend>
      <div className={cn('flex', orientation === 'vertical' ? 'flex-col gap-2' : 'flex-wrap gap-x-5 gap-y-2')}>
        {options.map((o) => {
          const optId = `${id}-${o.value}`;
          return (
            <div key={o.value} className="flex items-start gap-2">
              <input
                id={optId}
                type="radio"
                name={name}
                value={o.value}
                disabled={o.disabled}
                required={required}
                // Also styles the dot; the message itself is announced through the fieldset's aria-describedby.
                // oxlint-disable-next-line jsx-a11y/role-supports-aria-props
                aria-invalid={error ? true : undefined}
                aria-describedby={o.hint ? `${optId}-hint` : undefined}
                {...(value !== undefined ? { checked: value === o.value } : { defaultChecked: defaultValue === o.value })}
                onChange={(e) => e.target.checked && onValueChange?.(o.value)}
                className={
                  'mt-0.5 size-4 shrink-0 cursor-pointer appearance-none rounded-full border border-input bg-card transition-colors duration-150 ' +
                  'checked:border-[5px] checked:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ' +
                  'aria-invalid:border-danger-fg aria-invalid:checked:border-foreground disabled:cursor-not-allowed disabled:opacity-50'
                }
              />
              <span className="flex flex-col gap-0.5">
                <label htmlFor={optId} className="cursor-pointer text-form text-foreground">
                  {o.label}
                </label>
                {o.hint && (
                  <span id={`${optId}-hint`} className="text-label text-muted-foreground">
                    {o.hint}
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>
      <FieldMessages id={errorId} hintId={hintId} hint={hint} error={error} />
    </fieldset>
  );
}
