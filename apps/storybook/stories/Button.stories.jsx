import { Button } from '@agotasoft/ui';

export default {
  title: 'Core/Button',
  component: Button,
  args: { children: 'Approve', variant: 'primary', size: 'md', disabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'destructive'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
};

export const Primary = {};
export const Secondary = { args: { variant: 'secondary', children: 'Save as draft' } };
export const Ghost = { args: { variant: 'ghost', children: 'Cancel' } };
export const Destructive = { args: { variant: 'destructive', children: 'Void invoice' } };
export const Disabled = { args: { disabled: true } };

export const All = {
  render: () => (
    <div className="flex flex-col gap-4">
      {['sm', 'md'].map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-2">
          <Button size={size}>Approve</Button>
          <Button size={size} variant="secondary">Save</Button>
          <Button size={size} variant="ghost">Cancel</Button>
          <Button size={size} variant="destructive">Delete</Button>
          <Button size={size} disabled>Send</Button>
        </div>
      ))}
    </div>
  ),
};
