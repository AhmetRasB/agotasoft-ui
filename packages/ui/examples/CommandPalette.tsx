import { CommandPalette, type Command } from '@agotasoft/ui';
import { useState } from 'react';

export function Example({ navigate }: { navigate: (path: string) => void }) {
  const [open, setOpen] = useState(false);
  const commands: Command[] = [
    { id: 'new-invoice', label: 'Satış faturası kes', group: 'İşlemler', keywords: ['fatura', 'SAT'], shortcut: '⌘N', onSelect: () => navigate('/satis/yeni') },
    { id: 'parties', label: 'Cariler', group: 'Sayfalar', keywords: ['müşteri', 'tedarikçi'], onSelect: () => navigate('/cariler') },
  ];
  return <CommandPalette open={open} onOpenChange={setOpen} commands={commands} placeholder="Ne yapmak istiyorsunuz?" />;
}
