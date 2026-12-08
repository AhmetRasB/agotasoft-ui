import { useId, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from './cn.js';
import { useDialog } from './useDialog.js';
import { useLocale } from './locale.js';

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** Sticky bottom area, usually the actions. */
  footer?: ReactNode;
  side?: 'right' | 'left';
  /** Accessible name of the close button. Default from `LocaleProvider` (`Kapat`). */
  closeLabel?: string;
  className?: string;
  children?: ReactNode;
}

/** Side panel for details and edit forms, on a native modal <dialog> (focus trap, Esc, inert page). */
export function Sheet({ open, onOpenChange, title, description, footer, side = 'right', closeLabel, className, children }: SheetProps) {
  const { messages } = useLocale();
  const ref = useDialog(open, onOpenChange);
  const titleId = useId();
  const descId = useId();
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      className={cn(
        'fixed top-0 m-0 h-dvh max-h-none w-[min(30rem,100vw)] max-w-none bg-card p-0 text-card-foreground shadow-dialog',
        'backdrop:bg-neutral-950/40',
        side === 'right' ? 'right-0 left-auto border-l border-border' : 'left-0 border-r border-border',
        className,
      )}
    >
      {open && (
        <div className="flex h-full flex-col">
          <header className="flex items-start gap-3 border-b border-border px-5 py-4">
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-section font-semibold">{title}</h2>
              {description && <p id={descId} className="mt-0.5 text-body text-muted-foreground">{description}</p>}
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label={closeLabel ?? messages.close}
              className="-m-1 flex size-8 shrink-0 items-center justify-center rounded-control text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <X aria-hidden className="size-4" strokeWidth={1.5} />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 text-body">{children}</div>
          {footer && <footer className="flex justify-end gap-2 border-t border-border px-5 py-3">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}
