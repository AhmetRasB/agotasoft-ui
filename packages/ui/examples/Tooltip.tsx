import { Download } from 'lucide-react';
import { Button, Tooltip } from '@agotasoft/ui';

// Icon-only button: the aria-label is its name; the tooltip shows the same text to sighted users.
export function ExportButton({ onExport }: { onExport: () => void }) {
  return (
    <Tooltip content="Excel'e aktar">
      <Button variant="ghost" size="sm" aria-label="Excel'e aktar" onClick={onExport}>
        <Download />
      </Button>
    </Tooltip>
  );
}

// Truncated text: the full value on hover; the detail panel also shows it.
export function PartyCell({ name }: { name: string }) {
  return (
    <Tooltip content={name}>
      <span className="block max-w-48 truncate">{name}</span>
    </Tooltip>
  );
}
