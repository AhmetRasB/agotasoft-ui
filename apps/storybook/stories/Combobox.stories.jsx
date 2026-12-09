import { useState } from 'react';
import { Combobox, FormField } from '@agotasoft/ui';

export default { title: 'Forms/Combobox', component: Combobox };

const customers = [
  { value: 'c1', label: 'Çınar Yapı Ltd.', description: 'VKN 1234567890' },
  { value: 'c2', label: 'Şimşek Gıda A.Ş.', description: 'VKN 9876543210' },
  { value: 'c3', label: 'Ilgaz Turizm', description: 'VKN 5555555555' },
  { value: 'c4', label: 'İpek Tekstil', description: 'VKN 4444444444' },
  { value: 'c5', label: 'Akdeniz Lojistik', description: 'VKN 3333333333', disabled: true },
  { value: 'c6', label: 'Zeytin Dalı Kooperatifi', description: 'VKN 2222222222' },
];

function Local() {
  const [value, setValue] = useState('c2');
  return (
    <div className="flex max-w-sm flex-col gap-3 pb-72">
      <FormField label="Cari" hint="Unvan ya da vergi no">
        <Combobox options={customers} value={value} onValueChange={setValue} name="customer" />
      </FormField>
      <p className="text-label text-muted-foreground" data-testid="value">Değer: {value ?? '—'}</p>
    </div>
  );
}

export const Default = { render: () => <Local /> };

const search = (q, signal) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(() => resolve(customers.filter((c) => c.label.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')))), 300);
    signal.addEventListener('abort', () => {
      clearTimeout(t);
      reject(new DOMException('aborted', 'AbortError'));
    });
  });

export const ServerSearch = {
  render: () => (
    <div className="max-w-sm pb-72">
      <FormField label="Cari (sunucu)" error="Cari seçin" required>
        <Combobox loadOptions={search} placeholder="Unvan yazın" />
      </FormField>
    </div>
  ),
};

function LoadErrorDemo() {
  const [error, setError] = useState();
  return (
    <div className="max-w-sm pb-72">
      <FormField label="Cari (sunucu)" error={error}>
        <Combobox
          loadOptions={() => Promise.reject(new Error('offline'))}
          onLoadError={() => setError('Sunucuya ulaşılamadı')}
          placeholder="Unvan yazın"
        />
      </FormField>
      <p hidden data-testid="load-error">{error}</p>
    </div>
  );
}

export const LoadError = { render: () => <LoadErrorDemo /> };
