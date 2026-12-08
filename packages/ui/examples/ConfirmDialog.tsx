import { useState } from 'react';
import { Button, ConfirmDialog, Money, useToast } from '@agotasoft/ui';

// Delete with a server call: the dialog waits for the promise and shows the API error if it fails.
export function DeleteInvoice({ number, total, remove }: { number: string; total: number; remove: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const toast = useToast();
  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Sil
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          setError(undefined);
        }}
        title={`${number} silinsin mi?`}
        description="Silinen fatura geri getirilemez."
        confirmLabel="Faturayı sil"
        requireText={number}
        error={error}
        onConfirm={async () => {
          try {
            await remove();
            toast.show({ tone: 'success', title: `${number} silindi` });
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Silinemedi');
            throw e; // keeps the dialog open
          }
        }}
      >
        Tutar: <Money value={total} />
      </ConfirmDialog>
    </>
  );
}
