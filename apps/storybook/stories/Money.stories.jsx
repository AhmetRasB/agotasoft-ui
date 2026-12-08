import { Money } from '@agotasoft/ui';

export default { title: 'Core/Money', component: Money, args: { value: 1234.56, cents: true, currency: 'TRY' } };

export const Default = {};
export const Negative = { args: { value: -1234.56 } };
export const Kpi = { args: { value: 482350, cents: false } };
