import { cloneElement, isValidElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { cn } from './cn.js';

export interface TooltipProps {
  /** Short text; plain words, no links or buttons. */
  content: ReactNode;
  /** One element: a Button, a link, or a span with truncated text. */
  children: ReactElement<{ 'aria-describedby'?: string; 'aria-label'?: string }>;
  side?: 'top' | 'bottom';
  /** Milliseconds before it shows on hover. Focus shows it at once. Default 400. */
  delay?: number;
  className?: string;
}

/**
 * Extra hint on hover and keyboard focus. Hoverable, dismissible with Escape and persistent while pointed at (WCAG 1.4.13).
 * Never the only place for essential information: icon-only buttons still need `aria-label`.
 */
export function Tooltip({ content, children, side = 'top', delay = 400, className }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = (wait: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), wait);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && hide();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!isValidElement(children)) return children;
  // Same text as the accessible name: do not read it twice.
  const same = typeof content === 'string' && children.props['aria-label'] === content;
  const describedBy = [children.props['aria-describedby'], same ? '' : id].filter(Boolean).join(' ') || undefined;

  return (
    <span
      className="relative inline-flex"
      onPointerEnter={(e) => e.pointerType !== 'touch' && show(delay)}
      onPointerLeave={hide}
      onFocus={() => show(0)}
      onBlur={hide}
    >
      {cloneElement(children, { 'aria-describedby': describedBy })}
      <span
        id={id}
        role="tooltip"
        hidden={!open}
        className={cn(
          'absolute left-1/2 z-50 w-max max-w-64 -translate-x-1/2',
          side === 'top' ? 'bottom-full pb-1.5' : 'top-full pt-1.5', // padding bridges the gap so the pointer can move onto it
        )}
      >
        <span className={cn('block rounded-control bg-foreground px-2 py-1 text-label text-background shadow-popover', className)}>{content}</span>
      </span>
    </span>
  );
}
