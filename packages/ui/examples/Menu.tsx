import { Avatar, Menu } from '@agotasoft/ui';

export function Example({ companies, currentId, onSwitch }: { companies: { id: string; name: string }[]; currentId: string; onSwitch: (id: string) => void }) {
  const current = companies.find((c) => c.id === currentId);
  return (
    <Menu
      variant="block"
      label={`Şirket: ${current?.name ?? ''}`}
      trigger={
        <>
          <Avatar name={current?.name ?? ''} aria-hidden />
          <span className="truncate font-medium">{current?.name}</span>
        </>
      }
      items={companies.map((c) => ({ id: c.id, label: c.name, checked: c.id === currentId, onSelect: () => onSwitch(c.id) }))}
    />
  );
}
