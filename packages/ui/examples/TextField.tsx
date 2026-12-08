import { FormField, TextField } from '@agotasoft/ui';
import { Search } from 'lucide-react';

export function Example() {
  return (
    <>
      <FormField label="Tutar (₺)">
        <TextField name="amount" inputMode="decimal" leading="₺" />
      </FormField>
      <TextField type="search" aria-label="Fatura ara" leading={<Search />} />
    </>
  );
}
