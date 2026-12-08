import { Banner, Button } from '@agotasoft/ui';

export function Example({ onOpenPeriods }: { onOpenPeriods: () => void }) {
  return (
    <Banner
      tone="warning"
      title="Kasım dönemi kapalı"
      actions={
        <Button type="button" size="sm" variant="secondary" onClick={onOpenPeriods}>
          Dönemleri aç
        </Button>
      }
    >
      Bu döneme tarihli belge kaydedilemez. Düzeltme için dönemi yeniden açın.
    </Banner>
  );
}
