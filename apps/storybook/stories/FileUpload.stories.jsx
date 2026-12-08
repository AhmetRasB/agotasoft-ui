import { useState } from 'react';
import { FileUpload, FormField } from '@agotasoft/ui';

export default { title: 'Forms/FileUpload', component: FileUpload };

const seed = [
  { id: 'a', name: 'FŞ-2026-0142.xml', size: 18_432, status: 'done' },
  { id: 'b', name: 'FŞ-2026-0143.xml', size: 1_258_291, status: 'uploading', progress: 0.42 },
  { id: 'c', name: 'FŞ-2026-0144.xml', size: 9_120, status: 'error', error: 'UBL şemasına uymuyor: cbc:IssueDate eksik.' },
];

function Demo() {
  const [items, setItems] = useState(seed);
  return (
    <div className="max-w-lg">
      <FormField label="e-Fatura XML">
        <FileUpload
          accept=".xml,application/xml"
          multiple
          maxSize={2 * 1024 * 1024}
          hint="XML, en fazla 2 MB"
          items={items}
          onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))}
          onFilesAdd={(files) => setItems((l) => [...l, ...files.map((f, i) => ({ id: `${f.name}-${i}`, name: f.name, size: f.size, status: 'done' }))])}
        />
      </FormField>
    </div>
  );
}

export const Default = { render: () => <Demo /> };
