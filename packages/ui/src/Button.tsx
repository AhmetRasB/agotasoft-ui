import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from './cn.js';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Cobalt is reserved for `primary` (ADR-0001 D1). */
  variant?: ButtonVariant;
  /** `md` height follows density: `--control-h` (D11). */
  size?: ButtonSize;
}

const BASE =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium select-none ' +
  'transition-colors duration-150 ease-out ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ' +
  'disabled:pointer-events-none disabled:opacity-50 ' +
  '[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.5]';

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed',
  secondary: 'border border-input bg-card text-foreground hover:bg-accent active:bg-neutral-200',
  ghost: 'text-foreground hover:bg-accent active:bg-neutral-200',
  destructive: 'bg-destructive text-destructive-foreground hover:bg-danger-fg',
};

const SIZE: Record<ButtonSize, string> = {
  sm: 'h-7 px-2.5 text-body',
  md: 'h-(--control-h) px-3 text-form',
};

/** Action button. Use short imperative labels: "Approve", "Save" (D16). Lucide icons inside are sized automatically. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', className, type = 'button', ...props },
  ref,
) {
  return <button ref={ref} type={type} className={cn(BASE, VARIANT[variant], SIZE[size], className)} {...props} />;
});
