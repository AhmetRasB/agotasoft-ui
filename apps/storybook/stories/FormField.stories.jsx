import { FormField, TextField } from '@agotasoft/ui';

export default { title: 'Forms/FormField', component: FormField };

export const States = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-5">
      <FormField label="Unvan" hint="Faturada görünen ad">
        <TextField name="title" defaultValue="Demir Yapı Ltd. Şti." autoComplete="organization" />
      </FormField>
      <FormField label="Vergi no" hint="10 haneli vergi kimlik numarası" error="Vergi no 10 haneli olmalı" required>
        <TextField name="taxNo" inputMode="numeric" defaultValue="12345" />
      </FormField>
      <FormField label="Müşteri kodu" disabled>
        <TextField name="code" defaultValue="CAR-00042" />
      </FormField>
    </div>
  ),
};
