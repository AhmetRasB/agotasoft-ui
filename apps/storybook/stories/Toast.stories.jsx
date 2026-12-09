import { useEffect, useState } from 'react';
import { Button, ToastProvider, useToast } from '@agotasoft/ui';

export default {
  title: 'Feedback/Toast',
  component: ToastProvider,
  // Toasts are fixed to the viewport; render each story in its own frame on the docs page.
  parameters: { docs: { story: { inline: false, height: '360px' } } },
  decorators: [(Story) => <ToastProvider><Story /></ToastProvider>],
};

function Triggers() {
  const toast = useToast();
  const [rows, setRows] = useState(3);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-body" data-testid="rows">Kayıt: {rows}</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => toast.show({ tone: 'success', title: 'Fatura kaydedildi', description: 'FŞ-2026-0142 taslaklara eklendi.' })}>
          Kaydet
        </Button>
        <Button
          variant="destructive"
          onClick={() => {
            setRows(0);
            toast.show({ tone: 'success', title: '3 kayıt silindi', action: { label: 'Geri al', onClick: () => setRows(3) } });
          }}
        >
          Sil
        </Button>
        <Button variant="secondary" onClick={() => toast.show({ tone: 'danger', title: 'e-Fatura gönderilemedi', description: 'GİB yanıt vermedi.' })}>
          Gönder
        </Button>
        <Button variant="secondary" onClick={() => toast.show({ id: 'autosave', title: 'Taslak kaydedildi', duration: 1500 })}>
          Otomatik kayıt
        </Button>
        <Button variant="ghost" onClick={() => toast.dismiss()}>
          Hepsini kapat
        </Button>
      </div>
    </div>
  );
}

export const Default = { render: () => <Triggers /> };

function ShowAll() {
  const toast = useToast();
  useEffect(() => {
    toast.show({ id: 'a', tone: 'info', title: 'Dışa aktarma başladı', description: 'Hazır olunca e-posta gelecek.', duration: Infinity });
    toast.show({ id: 'b', tone: 'warning', title: '2 fatura portala gönderilemedi', duration: Infinity });
    toast.show({ id: 'c', tone: 'success', title: '3 kayıt silindi', action: { label: 'Geri al', onClick: () => {} }, duration: Infinity });
  }, [toast]);
  return <div className="h-72" />;
}

/** Static toasts for the visual test; real toasts close on their own. */
export const Tones = { tags: ['fullpage'], render: () => <ShowAll /> };
