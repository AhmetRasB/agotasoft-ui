import { StatusChip, type Status } from '@agotasoft/ui';
import type { Invoice } from './data';

// One mapping from domain status to tone and label, used everywhere.
export const INVOICE_STATUS: Record<Invoice['status'], { status: Status; label: string }> = {
  draft: { status: 'idle', label: 'Taslak' },
  open: { status: 'warning', label: 'Açık' },
  paid: { status: 'success', label: 'Ödendi' },
  overdue: { status: 'danger', label: 'Gecikmiş' },
};

export function InvoiceStatus({ value }: { value: Invoice['status'] }) {
  return <StatusChip status={INVOICE_STATUS[value].status}>{INVOICE_STATUS[value].label}</StatusChip>;
}
