import { Stepper } from '@agotasoft/ui';

const STEPS = [
  { id: 'bank', label: 'Banka mutabakatı' },
  { id: 'accruals', label: 'Tahakkuklar' },
  { id: 'vat', label: 'KDV mahsup' },
  { id: 'close', label: 'Dönemi kapat' },
];

export function Example() {
  return <Stepper steps={STEPS} current={1} />;
}
