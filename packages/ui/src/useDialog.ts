import { useEffect, useRef } from 'react';

/**
 * Drives a native <dialog> as a modal: showModal() gives focus trapping, Esc and an inert page for free.
 * Esc and backdrop clicks call onOpenChange(false); focus returns to the previously focused element on close.
 */
export function useDialog(open: boolean, onOpenChange: (open: boolean) => void) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      const previous = document.activeElement as HTMLElement | null;
      dialog.showModal();
      return () => previous?.focus?.();
    }
    if (!open && dialog.open) dialog.close();
    return undefined;
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      onOpenChange(false);
    };
    const onClick = (e: MouseEvent) => {
      if (e.target === dialog) onOpenChange(false);
    };
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('click', onClick);
    return () => {
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('click', onClick);
    };
  }, [onOpenChange]);

  return ref;
}
