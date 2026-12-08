import { Code } from '@agotasoft/ui';

export default { title: 'Core/Code', component: Code };

export const InText = {
  render: () => (
    <p className="text-body">
      Fatura <Code>SAT2026000000042</Code> kesildi · VKN <Code>1234567890</Code> · Hesap <Code>120.01</Code>
    </p>
  ),
};
