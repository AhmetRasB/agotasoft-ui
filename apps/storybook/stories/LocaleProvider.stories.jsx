import { DataTable, LocaleProvider, Money } from '@agotasoft/ui';

export default { title: 'Foundations/LocaleProvider', component: LocaleProvider };

const columns = [
  { id: 'name', header: 'Cari', value: (r) => r.name },
  { id: 'date', header: 'Tarih', type: 'date', value: (r) => r.date },
  { id: 'amount', header: 'Tutar', type: 'money', value: (r) => r.amount, total: true },
];
const rows = [
  { id: '1', name: 'Demir Yapı Ltd.', date: '2026-12-05T09:00:00Z', amount: 14400 },
  { id: '2', name: 'Ofis Kırtasiye A.Ş.', date: '2026-12-03T09:00:00Z', amount: -2350.5 },
];
const table = (caption) => <DataTable caption={caption} columns={columns} rows={rows} rowId={(r) => r.id} />;

export const TurkishAndEnglish = {
  render: () => (
    <div className="grid max-w-4xl gap-6 md:grid-cols-2">
      {table('tr-TR (varsayılan)')}
      <LocaleProvider locale="en-US">
        <div lang="en">
          {table('en-US')}
          <p className="mt-2 text-body">
            Balance: <Money value={-1234.56} />
          </p>
        </div>
      </LocaleProvider>
    </div>
  ),
};
