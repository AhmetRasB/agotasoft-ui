import { Banner, Button, Code, Money, Sheet, Stepper } from '@agotasoft/ui';
import { useState } from 'react';

// Recipe: review and confirm an irreversible action. Summary first, consequences in a banner, destructive action last.
export function ConfirmAction({ onConfirm }: { onConfirm?: () => void }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-page font-semibold">Ay sonu kapanışı</h1>
      <Stepper
        steps={[
          { id: 'bank', label: 'Banka mutabakatı' },
          { id: 'vat', label: 'KDV mahsup' },
          { id: 'close', label: 'Dönemi kapat' },
        ]}
        current={done ? 3 : 2}
      />
      {done ? (
        <Banner tone="success" title="Kasım 2026 kapatıldı">
          Bu döneme tarihli belge artık kaydedilemez.
        </Banner>
      ) : (
        <div>
          <Button type="button" variant="destructive" onClick={() => setOpen(true)}>
            Dönemi kapat
          </Button>
        </div>
      )}

      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Kasım 2026 dönemi kapatılsın mı?"
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Vazgeç
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setOpen(false);
                setDone(true);
                onConfirm?.();
              }}
            >
              Dönemi kapat
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-body">
            <dt className="text-muted-foreground">Yevmiye kaydı</dt>
            <dd>412</dd>
            <dt className="text-muted-foreground">KDV mahsup fişi</dt>
            <dd>
              <Code>KDV2026000000011</Code>
            </dd>
            <dt className="text-muted-foreground">Devreden KDV</dt>
            <dd>
              <Money value={18240.6} />
            </dd>
          </dl>
          <Banner tone="danger" title="Geri alınamaz">
            Kapalı döneme belge eklemek için dönemi yeniden açmak ve gerekçe yazmak gerekir.
          </Banner>
        </div>
      </Sheet>
    </section>
  );
}
