import { Button, EmptyState } from '@agotasoft/ui';
import { FileText } from 'lucide-react';

export function Example({ onCreate }: { onCreate: () => void }) {
  return (
    <EmptyState
      icon={<FileText />}
      title="Henüz satış faturası yok"
      description="İlk faturanızı kesin; burada listelenir."
      action={
        <Button type="button" onClick={onCreate}>
          Fatura kes
        </Button>
      }
    />
  );
}
