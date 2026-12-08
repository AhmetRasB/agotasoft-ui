import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from './cn.js';

export interface TabItem {
  id: string;
  label: ReactNode;
  /** Small trailing count, e.g. open items. */
  badge?: ReactNode;
  disabled?: boolean;
  /** The panel; only the selected one is rendered. */
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  /** Accessible name of the tab list, e.g. the record's name. */
  label: string;
  /** Selected id (controlled). Pair with `onValueChange`, e.g. to keep it in the URL. */
  value?: string;
  /** First selected id when uncontrolled. Default: the first enabled tab. */
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** `automatic` (default) selects on arrow keys; `manual` moves focus only and selects with Enter or Space, for slow panels. */
  activation?: 'automatic' | 'manual';
  className?: string;
  /** Classes for the panel. */
  panelClassName?: string;
}

/** In-page sections of one record or settings page (WAI-ARIA tabs: arrows, Home, End). For pages with their own URL, use links. */
export function Tabs({ items, label, value, defaultValue, onValueChange, activation = 'automatic', className, panelClassName }: TabsProps) {
  const base = useId();
  const enabled = items.filter((t) => !t.disabled);
  const [own, setOwn] = useState(defaultValue ?? enabled[0]?.id);
  const selectedId = value ?? own;
  const selected = items.find((t) => t.id === selectedId && !t.disabled) ?? enabled[0];

  const select = (id: string) => {
    if (value === undefined) setOwn(id);
    if (id !== selected?.id) onValueChange?.(id);
  };

  const onKeyDown = (e: KeyboardEvent, id: string) => {
    const i = enabled.findIndex((t) => t.id === id);
    const next =
      e.key === 'ArrowRight' ? enabled[(i + 1) % enabled.length]
      : e.key === 'ArrowLeft' ? enabled[(i - 1 + enabled.length) % enabled.length]
      : e.key === 'Home' ? enabled[0]
      : e.key === 'End' ? enabled[enabled.length - 1]
      : undefined;
    if (!next) return;
    e.preventDefault();
    document.getElementById(tabId(next.id))?.focus();
    if (activation === 'automatic') select(next.id);
  };

  const tabId = (id: string) => `${base}-tab-${id}`;
  const panelId = `${base}-panel`;

  return (
    <div className={cn('flex flex-col', className)}>
      <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-border">
        {items.map((t) => {
          const on = t.id === selected?.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={tabId(t.id)}
              aria-selected={on}
              aria-controls={on ? panelId : undefined}
              tabIndex={on ? 0 : -1}
              disabled={t.disabled}
              onClick={() => select(t.id)}
              onKeyDown={(e) => onKeyDown(e, t.id)}
              className={cn(
                'relative flex h-(--control-h) shrink-0 items-center gap-1.5 rounded-t-control px-3 text-form whitespace-nowrap transition-colors duration-150',
                'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring disabled:opacity-50',
                'after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full',
                on ? 'font-medium text-foreground after:bg-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t.label}
              {t.badge !== undefined && <span className="text-label tabular-nums text-muted-foreground">{t.badge}</span>}
            </button>
          );
        })}
      </div>
      {selected && (
        <div role="tabpanel" id={panelId} aria-labelledby={tabId(selected.id)} tabIndex={0} className={cn('pt-4 focus-visible:outline-2 focus-visible:outline-ring', panelClassName)}>
          {selected.content}
        </div>
      )}
    </div>
  );
}
