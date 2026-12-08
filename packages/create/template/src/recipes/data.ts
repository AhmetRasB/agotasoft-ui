// Sample data for the recipes. Replace with your API.
export interface Invoice {
  id: string;
  number: string;
  party: string;
  date: string;
  dueDate: string;
  total: number;
  status: 'draft' | 'open' | 'paid' | 'overdue';
}

export const INVOICES: Invoice[] = [
  { id: '1', number: 'SAT2026000000042', party: 'Demir Yapı Ltd.', date: '2026-12-05', dueDate: '2027-01-04', total: 14400, status: 'open' },
  { id: '2', number: 'SAT2026000000041', party: 'Ofis Kırtasiye A.Ş.', date: '2026-12-03', dueDate: '2026-12-03', total: 2350.5, status: 'paid' },
  { id: '3', number: 'SAT2026000000038', party: 'Çınar Gıda', date: '2026-11-02', dueDate: '2026-12-02', total: 8920, status: 'overdue' },
  { id: '4', number: 'SAT2026000000037', party: 'İnci Tekstil', date: '2026-10-28', dueDate: '2026-11-27', total: 21075.25, status: 'overdue' },
  { id: '5', number: 'SAT2026000000043', party: 'Güneş Enerji', date: '2026-12-06', dueDate: '2027-01-05', total: 5600, status: 'draft' },
];
