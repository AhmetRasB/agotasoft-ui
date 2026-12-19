import { ActionBar, Button } from '@agotasoft/ui';

export function Example({ onCancel, saving }: { onCancel: () => void; saving: boolean }) {
  return (
    <ActionBar>
      <Button type="button" variant="secondary" onClick={onCancel}>
        Vazgeç
      </Button>
      <Button type="submit" form="invoice-form" disabled={saving}>
        Kaydet
      </Button>
    </ActionBar>
  );
}
