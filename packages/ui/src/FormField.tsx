import { createContext, useContext, useId, type HTMLAttributes, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { cn } from './cn.js';
import { useLocale } from './locale.js';

export interface FormFieldContextValue {
  id: string;
  /** Ids of the hint and error text, for `aria-describedby`. */
  describedBy?: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

const FieldContext = createContext<FormFieldContextValue | null>(null);

/** The surrounding `FormField`, or `null`. Lets a custom control get the same id and descriptions. */
export function useFormField(): FormFieldContextValue | null {
  return useContext(FieldContext);
}

/** Merges a control's own props with the surrounding FormField's id, descriptions, invalid and required state. */
export function useFieldProps<P extends { id?: string; 'aria-describedby'?: string; 'aria-invalid'?: unknown; required?: boolean; disabled?: boolean }>(
  props: P,
): P {
  const field = useFormField();
  if (!field) return props;
  const describedBy = [field.describedBy, props['aria-describedby']].filter(Boolean).join(' ') || undefined;
  return {
    ...props,
    id: props.id ?? field.id,
    'aria-describedby': describedBy,
    'aria-invalid': props['aria-invalid'] ?? (field.invalid || undefined),
    required: props.required ?? (field.required || undefined),
    disabled: props.disabled ?? (field.disabled || undefined),
  };
}

export interface FieldMessageProps {
  id: string;
  error?: ReactNode;
  hint?: ReactNode;
  hintId: string;
}

/** Hint and error lines under a control. Error text gets a hidden "Hata:" prefix and an icon, never color alone. */
export function FieldMessages({ id, error, hint, hintId }: FieldMessageProps) {
  const { messages } = useLocale();
  return (
    <>
      {hint && (
        <p id={hintId} className="text-label text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={id} className="flex items-start gap-1 text-label font-medium text-danger-fg">
          <CircleAlert aria-hidden className="mt-px size-3.5 shrink-0" strokeWidth={1.5} />
          <span>
            <span className="sr-only">{messages.error}: </span>
            {error}
          </span>
        </p>
      )}
    </>
  );
}

export interface FormFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Visible label, linked to the control. */
  label: ReactNode;
  /** Help text under the control, read after the label. */
  hint?: ReactNode;
  /** Error text; marks the control invalid. Leave empty when valid. */
  error?: ReactNode;
  /** Sets `required` on the control and shows an asterisk. */
  required?: boolean;
  disabled?: boolean;
  /** Control id; generated when omitted. */
  htmlFor?: string;
  /** One control: TextField, TextArea, Select or a custom one using `useFieldProps`. */
  children: ReactNode;
}

/** Label, control, hint and error as one unit. Wires id, aria-describedby, aria-invalid and required into its control. */
export function FormField({ label, hint, error, required = false, disabled = false, htmlFor, className, children, ...props }: FormFieldProps) {
  const auto = useId();
  const id = htmlFor ?? auto;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cn('flex flex-col gap-1.5', className)} {...props}>
      <label htmlFor={id} className={cn('text-label font-medium text-foreground', disabled && 'text-muted-foreground')}>
        {label}
        {required && (
          <span aria-hidden className="ml-0.5 text-danger-fg">
            *
          </span>
        )}
      </label>
      <FieldContext.Provider value={{ id, describedBy, invalid: Boolean(error), required, disabled }}>{children}</FieldContext.Provider>
      <FieldMessages id={errorId} hintId={hintId} hint={hint} error={error} />
    </div>
  );
}

/** Shared control styling: density height, input border, cobalt focus ring, danger border when invalid. */
export const CONTROL =
  'w-full min-w-0 rounded-control border border-input bg-card text-form text-foreground ' +
  'transition-colors duration-150 ease-out placeholder:text-muted-foreground ' +
  'hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring focus-visible:border-ring ' +
  'aria-invalid:border-danger-fg aria-invalid:hover:border-danger-fg ' +
  'disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:hover:border-input';
