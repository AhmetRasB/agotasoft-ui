import { Button, Sheet } from '@agotasoft/ui';
import { useState } from 'react';

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
        Ayrıntı
      </Button>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="SAT2026000000042"
        description="Demir Yapı Ltd. · 05.12.2026"
        footer={
          <Button type="button" onClick={() => setOpen(false)}>
            Onayla
          </Button>
        }
      >
        <p>Fatura ayrıntıları burada.</p>
      </Sheet>
    </>
  );
}
