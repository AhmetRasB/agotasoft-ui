import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import { cn } from './cn.js';
import { searchKey } from './format.js';
import { useLocale } from './locale.js';
import { useDialog } from './useDialog.js';

export interface Command {
  id: string;
  label: string;
  group?: string;
  /** Extra search terms (synonyms, codes). */
  keywords?: string[];
  icon?: ReactNode;
  /** Display only, e.g. `⌘S`. */
  shortcut?: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: Command[];
  /** Toggle with ⌘K / Ctrl+K. Default `true`. */
  hotkey?: boolean;
  /** Search field text. Default from `LocaleProvider`. */
  placeholder?: string;
  /** Shown when nothing matches. Default from `LocaleProvider`. */
  emptyText?: ReactNode;
  /** Accessible name of the dialog. Default from `LocaleProvider`. */
  label?: string;
  /** Search text, controlled. Use with `onQueryChange`, e.g. to search on the server. */
  query?: string;
  /** Called on every keystroke, and with `''` when the menu opens. */
  onQueryChange?: (query: string) => void;
  /** `commands` are already filtered (server search): show them as given. */
  manualFilter?: boolean;
  /** Results are on their way: shows the loading text instead of the empty text. */
  loading?: boolean;
}

/** ⌘K command menu. Search is Turkish-aware and accent-insensitive ("satis" finds "Satış faturası"). */
export function CommandPalette({
  open,
  onOpenChange,
  commands,
  hotkey = true,
  placeholder: placeholderProp,
  emptyText: emptyTextProp,
  label: labelProp,
  query: queryProp,
  onQueryChange,
  manualFilter = false,
  loading = false,
}: CommandPaletteProps) {
  const { locale, messages } = useLocale();
  const placeholder = placeholderProp ?? messages.commandPlaceholder;
  const emptyText = emptyTextProp ?? messages.noResults;
  const label = labelProp ?? messages.commandMenu;
  const ref = useDialog(open, onOpenChange);
  const listId = useId();
  const [ownQuery, setOwnQuery] = useState('');
  const query = queryProp ?? ownQuery;
  const setQuery = (q: string) => {
    if (queryProp === undefined) setOwnQuery(q);
    onQueryChange?.(q);
  };
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hotkey, open, onOpenChange]);

  // Only on open: a new query or callback while open must not clear what the user typed.
  useEffect(() => {
    if (open) {
      setOwnQuery('');
      if (queryProp) onQueryChange?.('');
      setActive(0);
    }
    // Reset only when the menu opens.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const results = useMemo(() => {
    const terms = searchKey(query, locale).split(/\s+/).filter(Boolean);
    if (manualFilter || !terms.length) return commands;
    return commands.filter((c) => {
      const haystack = searchKey([c.label, c.group ?? '', ...(c.keywords ?? [])].join(' '), locale);
      return terms.every((t) => haystack.includes(t));
    });
  }, [commands, query, locale, manualFilter]);

  useEffect(() => setActive(0), [query, results.length]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (c: Command | undefined) => {
    if (!c) return;
    onOpenChange(false);
    c.onSelect();
  };

  const groups: Array<[string, Array<{ c: Command; i: number }>]> = [];
  results.forEach((c, i) => {
    const g = c.group ?? '';
    const last = groups[groups.length - 1];
    if (last && last[0] === g) last[1].push({ c, i });
    else groups.push([g, [{ c, i }]]);
  });
  const optionId = (i: number) => `${listId}-${i}`;

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className="fixed top-[12vh] mx-auto my-0 w-[min(36rem,calc(100vw-2rem))] max-w-none overflow-hidden rounded-card border border-border bg-popover p-0 text-popover-foreground shadow-dialog backdrop:bg-neutral-950/40"
    >
      {open && (
        <>
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
            <input
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={results.length ? optionId(active) : undefined}
              aria-autocomplete="list"
              aria-busy={loading || undefined}
              aria-label={placeholder}
              placeholder={placeholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActive((a) => Math.min(a + 1, results.length - 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActive((a) => Math.max(a - 1, 0));
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  run(results[active]);
                }
              }}
              className="h-11 min-w-0 flex-1 bg-transparent text-form outline-none placeholder:text-muted-foreground"
            />
          </div>
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            tabIndex={-1} // scrollable lists are tab stops in Chrome and Firefox; focus stays in the input
            className="max-h-80 overflow-y-auto p-1"
          >
            {results.length === 0 && (
              <li role="presentation" aria-live="polite" className="px-3 py-6 text-center text-body text-muted-foreground">
                {loading ? messages.loading : emptyText}
              </li>
            )}
            {groups.map(([group, items]) => (
              <li key={group || '_'} role="presentation">
                {group && <div role="presentation" className="px-2 pt-2 pb-1 text-label font-medium text-muted-foreground">{group}</div>}
                <ul role="group" aria-label={group || undefined}>
                  {items.map(({ c, i }) => (
                    <li
                      key={c.id}
                      id={optionId(i)}
                      role="option"
                      aria-selected={i === active}
                      onMouseMove={() => setActive(i)}
                      onClick={() => run(c)}
                      className={cn(
                        'flex h-9 cursor-pointer items-center gap-2 rounded-control px-2 text-body',
                        '[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.5] [&_svg]:text-muted-foreground',
                        i === active && 'bg-accent',
                      )}
                    >
                      {c.icon}
                      <span className="min-w-0 flex-1 truncate">{c.label}</span>
                      {c.shortcut && <kbd className="font-mono text-label text-muted-foreground">{c.shortcut}</kbd>}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </>
      )}
    </dialog>
  );
}
