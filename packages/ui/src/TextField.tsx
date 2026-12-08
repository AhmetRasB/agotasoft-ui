import { forwardRef, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { cn } from './cn.js';
import { CONTROL, useFieldProps } from './FormField.js';

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Icon or text before the value, e.g. a Lucide icon or `₺`. Decorative: put units in the label too. */
  leading?: ReactNode;
  /** Icon or text after the value, e.g. `kg`. */
  trailing?: ReactNode;
}

/** Single-line text input. Inside a FormField it gets its id, descriptions and state automatically. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { leading, trailing, className, type = 'text', ...rest },
  ref,
) {
  const props = useFieldProps(rest);
  const input = (
    <input
      ref={ref}
      type={type}
      className={cn(CONTROL, 'h-(--control-h) px-2.5', leading != null && 'pl-8', trailing != null && 'pr-9', leading == null && trailing == null && className)}
      {...props}
    />
  );
  if (leading == null && trailing == null) return input;
  const adorn = 'pointer-events-none absolute inset-y-0 flex items-center text-body text-muted-foreground [&_svg]:size-4 [&_svg]:stroke-[1.5]';
  return (
    <div className={cn('relative', className)}>
      {leading != null && (
        <span aria-hidden className={cn(adorn, 'left-2.5')}>
          {leading}
        </span>
      )}
      {input}
      {trailing != null && (
        <span aria-hidden className={cn(adorn, 'right-2.5')}>
          {trailing}
        </span>
      )}
    </div>
  );
});

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {}

/** Multi-line text input; `rows` defaults to 3 and the user can resize it vertically. */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea({ className, rows = 3, ...rest }, ref) {
  const props = useFieldProps(rest);
  return <textarea ref={ref} rows={rows} className={cn(CONTROL, 'resize-y px-2.5 py-1.5', className)} {...props} />;
});
