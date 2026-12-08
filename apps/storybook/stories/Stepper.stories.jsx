import { Stepper } from '@agotasoft/ui';

export default { title: 'Core/Stepper', component: Stepper };

const steps = [
  { id: 'upload', label: 'Upload', description: 'Bank statement' },
  { id: 'match', label: 'Match', description: '42 of 45 matched' },
  { id: 'review', label: 'Review' },
  { id: 'post', label: 'Post' },
];

export const Horizontal = { render: () => <Stepper className="max-w-2xl" steps={steps} current={2} /> };
export const Vertical = { render: () => <Stepper steps={steps} current={1} orientation="vertical" /> };
