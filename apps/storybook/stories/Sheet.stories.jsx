import { useState } from 'react';
import { Button, Money, Sheet, StatusChip } from '@agotasoft/ui';

export default { title: 'Core/Sheet', component: Sheet, tags: ['fullpage'], parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '560px' } } } };

export const Open = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div className="min-h-screen p-4">
        <Button variant="secondary" onClick={() => setOpen(true)}>Open details</Button>
        <Sheet
          open={open}
          onOpenChange={setOpen}
          title="FŞ-2026-0142"
          description="Şimşek Gıda A.Ş. · 05.12.2026"
          footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button>Approve</Button></>}
        >
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3">
            <dt className="text-muted-foreground">Status</dt><dd><StatusChip status="warning">Partially paid</StatusChip></dd>
            <dt className="text-muted-foreground">Amount</dt><dd><Money value={18450} /></dd>
            <dt className="text-muted-foreground">Paid</dt><dd><Money value={10000} /></dd>
            <dt className="text-muted-foreground">Due</dt><dd>04.01.2027</dd>
          </dl>
        </Sheet>
      </div>
    );
  },
};
