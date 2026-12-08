import { useState } from 'react';
import { Money, StatusChip, Tabs } from '@agotasoft/ui';

export default { title: 'Navigation/Tabs', component: Tabs };

const items = [
  {
    id: 'ozet',
    label: 'Özet',
    content: (
      <dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-body">
        <dt className="text-muted-foreground">Bakiye</dt>
        <dd><Money value={18240.6} /></dd>
        <dt className="text-muted-foreground">Durum</dt>
        <dd><StatusChip status="success">Aktif</StatusChip></dd>
      </dl>
    ),
  },
  { id: 'hareketler', label: 'Hareketler', badge: 42, content: <p className="text-body">42 hareket.</p> },
  { id: 'belgeler', label: 'Belgeler', badge: 7, content: <p className="text-body">7 belge.</p> },
  { id: 'efatura', label: 'e-Fatura', disabled: true, content: null },
  { id: 'notlar', label: 'Notlar', content: <p className="text-body">Not yok.</p> },
];

function Controlled(props) {
  const [tab, setTab] = useState('ozet');
  return (
    <div className="flex max-w-3xl flex-col gap-3">
      <Tabs label="Demir Yapı Ltd. Şti." items={items} value={tab} onValueChange={setTab} {...props} />
      <p className="text-label text-muted-foreground" data-testid="selected">Seçili: {tab}</p>
    </div>
  );
}

export const Default = { render: () => <Controlled /> };
export const ManualActivation = { render: () => <Controlled activation="manual" /> };
