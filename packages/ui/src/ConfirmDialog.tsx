import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { Button } from './Button.js';
import { cn } from './cn.js';
import { CONTROL } from './FormField.js';
import { useLocale } from './locale.js';
import { useDialog } from './useDialog.js';

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** A question naming the object: "Kasım 2026 dönemi kapatılsın mı?" */
  title: ReactNode;
  /** What happens and whether it can be undone. */
  description?: ReactNode;
  /** The action as a verb phrase: "Dönemi kapat", not "Evet" or "Tamam". */
  confirmLabel: string;
  /** Default from `LocaleProvider` (`Vazgeç`). */
  cancelLabel?: string;
  /** `danger` makes the confirm button destructive. Default `danger`. */
  tone?: 'danger' | 'default';
  /** Runs on confirm. Return a promise to keep the dialog open with buttons disabled until it settles; it closes on success. */
  onConfirm: () => void | Promise<void>;
  /** The user must type this text (e.g. the document number) before confirming. For irreversible actions on important records. */
  requireText?: string;
  /** Error from the last attempt, shown above the buttons, e.g. the API message. */
  error?: ReactNode;
  /** Details: a summary list, amounts, a Banner with consequences. */
  children?: ReactNode;
  className?: string;
}

/**
 * Asks before an action that is destructive or hard to undo. Native modal `<dialog>` with role alertdialog.
 * Focus starts on Cancel (on the type-to-confirm field with `requireText`), even when `children` hold other fields.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = 'danger',
  onConfirm,
  requireText,
  error,
  children,
  className,
}: ConfirmDialogProps) {
  const { messages, locale } = useLocale();
  const [pending, setPending] = useState(false);
  const [typed, setTyped] = useState('');
  const ref = useDialog(open, (o) => !pending && onOpenChange(o));
  const titleId = useId();
  const descId = useId();
  const inputId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const typedRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setTyped('');
  }, [open]);

  // Runs after useDialog's showModal(), which focused the first focusable element, maybe a field in `children`.
  useEffect(() => {
    if (open) (requireText ? typedRef.current : cancelRef.current)?.focus();
  }, [open, requireText]);

  const matches = !requireText || typed.trim().toLocaleLowerCase(locale) === requireText.toLocaleLowerCase(locale);

  const confirm = async () => {
    if (!matches || pending) return;
    const result = onConfirm();
    if (!result) return onOpenChange(false);
    setPending(true);
    try {
      await result;
      onOpenChange(false);
    } catch {
      // stay open; the caller shows `error`
    } finally {
      setPending(false);
    }
  };

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      className={cn(
        'fixed inset-0 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] max-w-none overflow-y-auto rounded-card border border-border bg-card p-0 text-card-foreground shadow-dialog backdrop:bg-neutral-950/40',
        className,
      )}
    >
      {open && (
        <form
          method="dialog"
          className="flex flex-col gap-4 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            void confirm();
          }}
        >
          <div className="flex flex-col gap-1">
            <h2 id={titleId} className="text-section font-semibold">
              {title}
            </h2>
            {description && (
              <p id={descId} className="text-body text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {children && <div className="text-body">{children}</div>}
          {requireText && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor={inputId} className="text-label font-medium">
                {messages.typeToConfirm.replace('{text}', requireText)}
              </label>
              <input
                ref={typedRef}
                id={inputId}
                autoComplete="off"
                spellCheck={false}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                className={cn(CONTROL, 'h-(--control-h) px-2.5 font-mono')}
              />
            </div>
          )}
          {error && (
            <p role="alert" className="flex items-start gap-1.5 text-body text-danger-fg">
              <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
              <span>{error}</span>
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button ref={cancelRef} type="button" variant="secondary" disabled={pending} onClick={() => onOpenChange(false)}>
              {cancelLabel ?? messages.cancel}
            </Button>
            <Button type="submit" variant={tone === 'danger' ? 'destructive' : 'primary'} disabled={!matches || pending} aria-busy={pending || undefined}>
              {confirmLabel}
            </Button>
          </div>
        </form>
      )}
    </dialog>
  );
}
