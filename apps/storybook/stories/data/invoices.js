// Fictional sample data for stories and tests.
export const invoices = [
  { id: 'FŞ-2026-0142', customer: 'Şimşek Gıda A.Ş.', date: '2026-12-05T08:30:00Z', due: '2027-01-04', amount: 18450.0, status: 'warning' },
  { id: 'FŞ-2026-0141', customer: 'Çınar Yapı Ltd.', date: '2026-12-04T13:10:00Z', due: '2026-12-19', amount: 4230.75, status: 'success' },
  { id: 'FŞ-2026-0139', customer: 'Ilgaz Turizm', date: '2026-12-02T10:00:00Z', due: '2026-11-30', amount: 12999.9, status: 'danger' },
  { id: 'FŞ-2026-0137', customer: 'Akdeniz Lojistik', date: '2026-11-28T09:45:00Z', due: '2026-12-28', amount: -850.0, status: 'idle' },
  { id: 'FŞ-2026-0135', customer: 'İpek Tekstil', date: '2026-11-25T15:20:00Z', due: '2026-12-25', amount: 2760.4, status: 'success' },
  { id: 'FŞ-2026-0130', customer: 'Zeytin Dalı Kooperatifi', date: '2026-11-20T11:00:00Z', due: '2026-12-20', amount: 640.0, status: 'success' },
];

export const statusLabel = { success: 'Paid', warning: 'Partially paid', danger: 'Overdue', idle: 'Draft', info: 'Info', ai: 'AI suggestion' };
