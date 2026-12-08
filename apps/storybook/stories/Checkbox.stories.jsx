import { Checkbox } from '@agotasoft/ui';

export default { title: 'Forms/Checkbox', component: Checkbox };

export const Default = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      <Checkbox name="efatura" label="e-Fatura mükellefi" hint="Faturalar GİB üzerinden e-Fatura olarak gönderilir." defaultChecked />
      <Checkbox name="earsiv" label="e-Arşiv faturası gönder" />
      <Checkbox name="locked" label="Dönem kilitli" disabled />
    </div>
  ),
};
