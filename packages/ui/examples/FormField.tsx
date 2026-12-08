import { FormField, TextField } from '@agotasoft/ui';

export function Example({ error }: { error?: string }) {
  return (
    <FormField label="Vergi no" hint="10 haneli vergi kimlik numarası" error={error} required>
      <TextField name="taxNo" inputMode="numeric" autoComplete="off" maxLength={10} />
    </FormField>
  );
}
