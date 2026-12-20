import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from './cn.js';

/** Box styles shared with DataTable's row selection. */
export const BOX =
  'peer size-4 shrink-0 cursor-pointer appearance-none rounded-badge border border-input bg-card transition-colors duration-150 ' +
  'checked:border-foreground checked:bg-foreground indeterminate:border-foreground indeterminate:bg-foreground ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ' +
  'aria-invalid:border-danger-fg disabled:cursor-not-allowed disabled:opacity-50';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Visible label next to the box. */
  label: ReactNode;
  /** Help text under the label. */
  hint?: ReactNode;
}

/** A single yes/no choice that takes effect when the form is submitted. Neutral, not cobalt (D1). */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ label, hint, id, className, ...props }, ref) {
  const auto = useId();
  const inputId = id ?? auto;
  const hintId = hint ? `${inputId}-hint` : undefined;
  return (
    <div className={cn('flex items-start gap-2', className)}>
      <span className="relative mt-0.5 flex">
        <input ref={ref} id={inputId} type="checkbox" aria-describedby={hintId} className={BOX} {...props} />
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className="pointer-events-none absolute inset-0 hidden size-4 fill-none stroke-background stroke-2 peer-checked:block"
        >
          <path d="M4 8.5l2.5 2.5L12 5.5" />
        </svg>
      </span>
      <span className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="cursor-pointer text-form text-foreground">
          {label}
        </label>
        {hint && (
          <span id={hintId} className="text-label text-muted-foreground">
            {hint}
          </span>
        )}
      </span>
    </div>
  );
});

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role'> {
  label: ReactNode;
  hint?: ReactNode;
  /** Called with the new state; `onChange` still works. */
  onCheckedChange?: (checked: boolean) => void;
}

/** On/off for a setting that applies immediately. In a form that is submitted, use Checkbox. */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ label, hint, id, className, onChange, onCheckedChange, ...props }, ref) {
  const auto = useId();
  const inputId = id ?? auto;
  const hintId = hint ? `${inputId}-hint` : undefined;
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <span className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="cursor-pointer text-form text-foreground">
          {label}
        </label>
        {hint && (
          <span id={hintId} className="text-label text-muted-foreground">
            {hint}
          </span>
        )}
      </span>
      <span className="relative mt-0.5 flex shrink-0">
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          role="switch"
          aria-describedby={hintId}
          onChange={(e) => {
            onChange?.(e);
            onCheckedChange?.(e.target.checked);
          }}
          className={
            'peer h-5 w-9 cursor-pointer appearance-none rounded-full bg-input transition-colors duration-150 checked:bg-foreground ' +
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none'
          }
          {...props}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute top-0.5 left-0.5 size-4 rounded-full border border-border bg-card transition-transform duration-150 peer-checked:translate-x-4 motion-reduce:transition-none"
        />
      </span>
    </div>
  );
});
