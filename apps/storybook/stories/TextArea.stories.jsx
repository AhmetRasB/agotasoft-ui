import { FormField, TextArea } from '@agotasoft/ui';

export default { title: 'Forms/TextArea', component: TextArea };

export const Default = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-5">
      <FormField label="Açıklama">
        <TextArea name="note" defaultValue="Aralık ayı kira bedeli." />
      </FormField>
      <FormField label="Ret gerekçesi" hint="En fazla 500 karakter" error="Gerekçe yazın" required>
        <TextArea name="reason" maxLength={500} />
      </FormField>
    </div>
  ),
};
