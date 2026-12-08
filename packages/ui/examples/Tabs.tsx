import { DataTable, Money, Tabs, type Column } from '@agotasoft/ui';

type Movement = { id: string; doc: string; amount: number };
const columns: Column<Movement>[] = [
  { id: 'doc', header: 'Belge', value: (r) => r.doc },
  { id: 'amount', header: 'Tutar', type: 'money', value: (r) => r.amount },
];

// A customer's detail page; the selected tab lives in the URL so reloads keep it.
export function Example({ tab, setTab, movements }: { tab: string; setTab: (id: string) => void; movements: Movement[] }) {
  return (
    <Tabs
      label="Demir Yapı Ltd. Şti."
      value={tab}
      onValueChange={setTab}
      items={[
        { id: 'ozet', label: 'Özet', content: <p>Bakiye: <Money value={18240.6} /></p> },
        {
          id: 'hareketler',
          label: 'Hareketler',
          badge: movements.length,
          content: <DataTable caption="Cari hareketleri" columns={columns} rows={movements} rowId={(r) => r.id} />,
        },
        { id: 'belgeler', label: 'Belgeler', content: <p>Belge yok.</p> },
      ]}
    />
  );
}
