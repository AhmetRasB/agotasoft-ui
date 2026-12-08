import { FormField, TextField } from '@agotasoft/ui';
import { Search } from 'lucide-react';

export default { title: 'Forms/TextField', component: TextField };

export const Default = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-5">
      <FormField label="E-posta">
        <TextField type="email" name="email" placeholder="ornek@firma.com.tr" autoComplete="email" />
      </FormField>
      <FormField label="Tutar (₺)">
        <TextField name="amount" inputMode="decimal" leading="₺" defaultValue="1.234,56" />
      </FormField>
      <FormField label="Ağırlık (kg)">
        <TextField name="weight" inputMode="decimal" trailing="kg" defaultValue="12,5" />
      </FormField>
      <TextField type="search" aria-label="Fatura ara" placeholder="Fatura ara" leading={<Search />} />
    </div>
  ),
};
