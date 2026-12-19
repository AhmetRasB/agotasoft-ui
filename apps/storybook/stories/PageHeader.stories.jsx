import { Download, FileSpreadsheet, FileText, Plus } from 'lucide-react';
import { Button, PageHeader, StatusChip } from '@agotasoft/ui';

export default { title: 'Core/PageHeader', component: PageHeader };

const Frame = ({ children }) => <div className="max-w-4xl border-b border-border px-4 py-2">{children}</div>;

export const List = {
  render: () => (
    <Frame>
      <PageHeader
        title="Cariler"
        description="64 aktif cari"
        actions={
          <>
            <Button variant="secondary"><FileSpreadsheet />Excel'e aktar</Button>
            <Button><Plus />Yeni cari</Button>
          </>
        }
      />
    </Frame>
  ),
};

export const Report = {
  render: () => (
    <Frame>
      <PageHeader
        breadcrumbs={[{ label: 'Defter' }]}
        title="Mizan"
        status={<StatusChip status="success">Dengeli · Tek Düzen Hesap Planı</StatusChip>}
        actions={
          <>
            <Button variant="secondary"><FileSpreadsheet />Excel</Button>
            <Button variant="secondary"><FileText />PDF</Button>
            <Button><Download />Kesin mizan</Button>
          </>
        }
      />
    </Frame>
  ),
};

export const Record = {
  render: () => (
    <Frame>
      <PageHeader
        breadcrumbs={[{ label: 'Cari' }, { label: 'Cariler', href: '#cariler' }]}
        title="Bursa Dokuma A.Ş."
        description="120.01.004"
        status={<StatusChip status="danger">Vadesi geçmiş</StatusChip>}
        actions={<Button variant="secondary">Ekstre</Button>}
      />
    </Frame>
  ),
};

export const Narrow = {
  render: () => (
    <div className="w-80 border-b border-border px-4 py-2">
      <PageHeader
        breadcrumbs={[{ label: 'Cari' }, { label: 'Cariler', href: '#cariler' }]}
        title="Marmara İplik San. Tic. Ltd. Şti."
        status={<StatusChip status="warning">Onay bekliyor</StatusChip>}
        actions={<Button>Onayla</Button>}
      />
    </div>
  ),
};
