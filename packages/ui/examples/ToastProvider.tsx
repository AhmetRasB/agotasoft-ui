import type { ReactNode } from 'react';
import { Button, ToastProvider, useToast } from '@agotasoft/ui';

// One provider at the root; any component below calls useToast().
export function App({ children }: { children: ReactNode }) {
  return <ToastProvider regionClassName="max-md:bottom-20">{children}</ToastProvider>;
}

export function DeleteButton({ remove, restore }: { remove: () => void; restore: () => void }) {
  const toast = useToast();
  return (
    <Button
      variant="destructive"
      onClick={() => {
        remove();
        toast.show({ tone: 'success', title: '3 kayıt silindi', action: { label: 'Geri al', onClick: restore } });
      }}
    >
      Sil
    </Button>
  );
}
