import { useState } from 'react';
import { FileUpload, FormField, type UploadItem } from '@agotasoft/ui';

// e-Invoice XML import: the page uploads; the component shows progress and errors per file.
export function InvoiceImport({ upload }: { upload: (file: File, onProgress: (p: number) => void) => Promise<void> }) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const patch = (id: string, p: Partial<UploadItem>) => setItems((list) => list.map((i) => (i.id === id ? { ...i, ...p } : i)));
  return (
    <FormField label="e-Fatura XML">
      <FileUpload
        accept=".xml,application/xml"
        multiple
        maxSize={10 * 1024 * 1024}
        hint="XML, en fazla 10 MB"
        items={items}
        onRemove={(id) => setItems((list) => list.filter((i) => i.id !== id))}
        onFilesAdd={(files) => {
          for (const file of files) {
            const id = crypto.randomUUID();
            setItems((list) => [...list, { id, name: file.name, size: file.size, status: 'uploading', progress: 0 }]);
            upload(file, (p) => patch(id, { progress: p }))
              .then(() => patch(id, { status: 'done' }))
              .catch((e: Error) => patch(id, { status: 'error', error: e.message }));
          }
        }}
      />
    </FormField>
  );
}
