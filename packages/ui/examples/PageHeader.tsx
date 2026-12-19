import { Button, PageHeader, StatusChip, type RenderLink } from '@agotasoft/ui';
import { FileSpreadsheet, Plus } from 'lucide-react';

export function Example({ renderLink, onExport, onCreate }: { renderLink: RenderLink; onExport: () => void; onCreate: () => void }) {
  return (
    <PageHeader
      breadcrumbs={[{ label: 'Cari' }]}
      title="Cariler"
      description="64 aktif cari"
      status={<StatusChip status="success">Mutabakat tamam</StatusChip>}
      renderLink={renderLink}
      actions={
        <>
          <Button type="button" variant="secondary" onClick={onExport}>
            <FileSpreadsheet />
            Excel'e aktar
          </Button>
          <Button type="button" onClick={onCreate}>
            <Plus />
            Yeni cari
          </Button>
        </>
      }
    />
  );
}
