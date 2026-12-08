import { FormField, TextArea } from '@agotasoft/ui';

export function Example() {
  return (
    <FormField label="Ret gerekçesi" hint="En fazla 500 karakter" required>
      <TextArea name="reason" maxLength={500} />
    </FormField>
  );
}
