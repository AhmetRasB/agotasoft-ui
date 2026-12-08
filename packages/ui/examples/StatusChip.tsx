import { StatusChip, type Status } from '@agotasoft/ui';

// Map each domain status to one tone, once.
const INVOICE_STATUS: Record<'draft' | 'pending' | 'paid' | 'overdue', { status: Status; label: string }> = {
  draft: { status: 'idle', label: 'Taslak' },
  pending: { status: 'warning', label: 'Onay bekliyor' },
  paid: { status: 'success', label: 'Ödendi' },
  overdue: { status: 'danger', label: 'Gecikmiş' },
};

export function Example({ state }: { state: keyof typeof INVOICE_STATUS }) {
  const s = INVOICE_STATUS[state];
  return <StatusChip status={s.status}>{s.label}</StatusChip>;
}
