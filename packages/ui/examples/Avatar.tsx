import { Avatar } from '@agotasoft/ui';

export function Example({ name }: { name: string }) {
  return (
    <span className="flex items-center gap-2 text-body">
      <Avatar name={name} aria-hidden />
      {name}
    </span>
  );
}
