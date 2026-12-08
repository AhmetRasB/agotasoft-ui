import { Copy, Download, Printer } from 'lucide-react';
import { Button, Tooltip } from '@agotasoft/ui';

export default { title: 'Overlays/Tooltip', component: Tooltip };

export const IconButtons = {
  render: () => (
    <div className="flex gap-1 pt-10">
      <Tooltip content="Excel'e aktar">
        <Button variant="ghost" size="sm" aria-label="Excel'e aktar"><Download /></Button>
      </Tooltip>
      <Tooltip content="Yazdır (⌘P)">
        <Button variant="ghost" size="sm" aria-label="Yazdır"><Printer /></Button>
      </Tooltip>
      <Tooltip content="Belge numarasını kopyala" side="bottom">
        <Button variant="ghost" size="sm" aria-label="Kopyala"><Copy /></Button>
      </Tooltip>
    </div>
  ),
};
