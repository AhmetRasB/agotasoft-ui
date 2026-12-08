import { FormField, Select } from '@agotasoft/ui';

export function Example() {
  return (
    <FormField label="Para birimi" required>
      <Select
        name="currency"
        placeholder
        required
        options={[
          { value: 'TRY', label: 'Türk lirası (₺)' },
          { value: 'EUR', label: 'Euro (€)' },
          { value: 'USD', label: 'ABD doları ($)' },
        ]}
      />
    </FormField>
  );
}
