import { Button } from '@agotasoft/ui';
import { Check } from 'lucide-react';

export function Example({ onApprove, onSave }: { onApprove: () => void; onSave: () => void }) {
  return (
    <div className="flex gap-2">
      <Button type="button" onClick={onApprove}>
        <Check /> Onayla
      </Button>
      <Button type="button" variant="secondary" onClick={onSave}>
        Taslak kaydet
      </Button>
    </div>
  );
}
