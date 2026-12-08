import { FormField, Select } from '@agotasoft/ui';

export default { title: 'Forms/Select', component: Select };

const currencies = [
  { value: 'TRY', label: 'Türk lirası (₺)' },
  { value: 'EUR', label: 'Euro (€)' },
  { value: 'USD', label: 'ABD doları ($)' },
];

export const Default = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-5">
      <FormField label="Para birimi" required>
        <Select name="currency" placeholder required options={currencies} />
      </FormField>
      <FormField label="Birim">
        <Select name="unit" defaultValue="adet" options={[{ value: 'adet', label: 'Adet' }, { value: 'kg', label: 'Kilogram' }, { value: 'lt', label: 'Litre' }]} />
      </FormField>
      <FormField label="KDV oranı" error="KDV oranı seçin">
        <Select name="vat" placeholder options={[{ value: '20', label: '%20' }, { value: '10', label: '%10' }, { value: '1', label: '%1' }]} />
      </FormField>
    </div>
  ),
};
