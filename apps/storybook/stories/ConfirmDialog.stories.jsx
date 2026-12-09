import { useState } from 'react';
import { Button, Code, ConfirmDialog, FormField, Money, TextArea } from '@agotasoft/ui';

export default {
  title: 'Overlays/ConfirmDialog',
  component: ConfirmDialog,
  tags: ['fullpage'],
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '520px' } } },
};

function Demo({ initialOpen = true, requireText, fail }) {
  const [open, setOpen] = useState(initialOpen);
  const [result, setResult] = useState('');
  const [error, setError] = useState();
  return (
    <div className="min-h-screen p-4">
      <Button variant="destructive" onClick={() => setOpen(true)}>Faturayı sil</Button>
      <p className="mt-2 text-label text-muted-foreground" data-testid="result">{result}</p>
      <ConfirmDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          setError(undefined);
        }}
        title="FŞ-2026-0142 silinsin mi?"
        description="Silinen fatura geri getirilemez."
        confirmLabel="Faturayı sil"
        requireText={requireText}
        error={error}
        onConfirm={() =>
          new Promise((resolve, reject) =>
            setTimeout(() => {
              if (fail) {
                setError('Fatura e-Arşiv portalına gönderilmiş; önce iptal edin.');
                reject(new Error('fail'));
              } else {
                setResult('Silindi');
                resolve();
              }
            }, 300),
          )
        }
      >
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          <dt className="text-muted-foreground">Belge</dt>
          <dd><Code>FŞ-2026-0142</Code></dd>
          <dt className="text-muted-foreground">Tutar</dt>
          <dd><Money value={18450} /></dd>
        </dl>
      </ConfirmDialog>
    </div>
  );
}

export const Default = { render: () => <Demo /> };
export const TypeToConfirm = { render: () => <Demo requireText="FŞ-2026-0142" /> };
export const ServerError = { render: () => <Demo initialOpen={false} fail /> };

function WithReasonDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div className="min-h-screen p-4">
      <Button variant="destructive" onClick={() => setOpen(true)}>Anonimleştir</Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Kişisel veriler silinsin mi?"
        description="Cari kartındaki ad, telefon ve adres kalıcı olarak anonimleştirilir."
        confirmLabel="Anonimleştir"
        onConfirm={() => {}}
      >
        <FormField label="Gerekçe" hint="KVKK başvuru numarası ya da kısa açıklama">
          <TextArea rows={2} />
        </FormField>
      </ConfirmDialog>
    </div>
  );
}

export const WithReason = { render: () => <WithReasonDemo /> };
