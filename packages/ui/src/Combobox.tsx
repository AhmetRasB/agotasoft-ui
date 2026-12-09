import { useEffect, useId, useMemo, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { ChevronDown, LoaderCircle } from 'lucide-react';
import { cn } from './cn.js';
import { CONTROL, useFieldProps } from './FormField.js';
import { searchKey } from './format.js';
import { useLocale } from './locale.js';

export interface ComboboxOption {
  value: string;
  label: string;
  /** Second line, e.g. tax number or account code. Also searched. */
  description?: string;
  /** Extra search terms (codes, old names). */
  keywords?: string[];
  disabled?: boolean;
}

export interface ComboboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'children'> {
  /** Options to search, or the known ones (including the selected one) when `loadOptions` is set. */
  options?: ComboboxOption[];
  /** Searches on the server instead; called 250 ms after typing stops. Return at most ~50 options. */
  loadOptions?: (query: string, signal: AbortSignal) => Promise<ComboboxOption[]>;
  /** Selected value (controlled); `null` for none. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null, option: ComboboxOption | null) => void;
  /** Shown when nothing matches. Default from `LocaleProvider`. */
  emptyText?: ReactNode;
  /** Most options shown at once; type to narrow. Default 50. */
  limit?: number;
  /** Called when `loadOptions` rejects (not on abort). The list shows `loadErrorText`; put a message in `FormField` `error` too if the field can't be left empty. */
  onLoadError?: (error: unknown) => void;
  /** Shown in the list when `loadOptions` fails. Default from `LocaleProvider`. */
  loadErrorText?: ReactNode;
}

/**
 * Searchable picker for long lists: customers, products, accounts. Turkish-aware ("cinar" finds "Çınar"). Form value goes in `name`.
 * Typing clears the selection at once (the field never shows one record while holding another); Escape puts it back.
 */
export function Combobox({
  options = [],
  loadOptions,
  value,
  defaultValue = null,
  onValueChange,
  emptyText,
  limit = 50,
  onLoadError,
  loadErrorText,
  name,
  className,
  placeholder,
  ...rest
}: ComboboxProps) {
  const props = useFieldProps(rest);
  const { locale, messages } = useLocale();
  const listId = useId();
  const [own, setOwn] = useState(defaultValue);
  const selectedValue = value === undefined ? own : value;
  const [picked, setPicked] = useState<ComboboxOption | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null); // null: show the selected label
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState<ComboboxOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const before = useRef<ComboboxOption | null>(null); // selection that typing cleared; Escape restores it
  const onLoadErrorRef = useRef(onLoadError);
  onLoadErrorRef.current = onLoadError;

  const selected =
    options.find((o) => o.value === selectedValue) ??
    loaded.find((o) => o.value === selectedValue) ??
    (picked?.value === selectedValue ? picked : null);

  useEffect(() => {
    if (!loadOptions || !open) return;
    const ctrl = new AbortController();
    setLoading(true);
    const t = setTimeout(() => {
      loadOptions(query ?? '', ctrl.signal)
        .then((r) => {
          if (ctrl.signal.aborted) return;
          setLoaded(r);
          setFailed(false);
        })
        .catch((err: unknown) => {
          if (ctrl.signal.aborted) return;
          setLoaded([]);
          setFailed(true);
          onLoadErrorRef.current?.(err);
        })
        .finally(() => !ctrl.signal.aborted && setLoading(false));
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [loadOptions, open, query]);

  const results = useMemo(() => {
    if (loadOptions) return loaded.slice(0, limit);
    const terms = searchKey(query ?? '', locale).split(/\s+/).filter(Boolean);
    const hits = terms.length
      ? options.filter((o) => {
          const hay = searchKey([o.label, o.description ?? '', ...(o.keywords ?? [])].join(' '), locale);
          return terms.every((t) => hay.includes(t));
        })
      : options;
    return hits.slice(0, limit);
  }, [loadOptions, loaded, options, query, locale, limit]);

  useEffect(() => setActive(0), [query, open]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const commit = (o: ComboboxOption | null) => {
    if (value === undefined) setOwn(o?.value ?? null);
    setPicked(o);
    if ((o?.value ?? null) !== selectedValue) onValueChange?.(o?.value ?? null, o);
  };

  const choose = (o: ComboboxOption | null) => {
    if (o?.disabled) return;
    before.current = null;
    commit(o);
    setQuery(null);
    setOpen(false);
  };

  const close = () => {
    // Leaving with typed but unchosen text: the selection is already cleared, so the field empties.
    before.current = null;
    setQuery(null);
    setOpen(false);
  };

  const optionId = (i: number) => `${listId}-${i}`;
  const showList = open && !props.disabled;

  return (
    <div
      className={cn('relative', className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <input
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && results.length ? optionId(active) : undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={query ?? selected?.label ?? ''}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          if (selectedValue !== null) {
            before.current = selected;
            commit(null);
          }
        }}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (!open) return setOpen(true);
            const d = e.key === 'ArrowDown' ? 1 : -1;
            setActive((a) => Math.min(Math.max(a + d, 0), Math.max(results.length - 1, 0)));
          } else if (e.key === 'Enter' && showList) {
            e.preventDefault();
            if (results[active]) choose(results[active]);
          } else if (e.key === 'Escape' && (open || before.current)) {
            e.preventDefault();
            if (before.current) commit(before.current);
            before.current = null;
            setQuery(null);
            setOpen(false);
          }
        }}
        className={cn(CONTROL, 'h-(--control-h) pr-8 pl-2.5')}
        {...props}
      />
      {loading ? (
        <LoaderCircle aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 animate-spin text-muted-foreground motion-reduce:animate-none" strokeWidth={1.5} />
      ) : (
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
      )}
      {name && <input type="hidden" name={name} value={selectedValue ?? ''} />}
      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        tabIndex={-1} // scrollable lists are tab stops in Chrome and Firefox; focus stays in the input
        hidden={!showList}
        className="absolute top-full right-0 left-0 z-50 mt-1 max-h-64 overflow-y-auto rounded-card border border-border bg-popover p-1 text-popover-foreground shadow-popover"
      >
        {results.length === 0 && (
          <li role="presentation" className="px-2 py-3 text-center text-body text-muted-foreground">
            {loading ? messages.loading : failed ? (loadErrorText ?? messages.loadFailed) : (emptyText ?? messages.noResults)}
          </li>
        )}
        {results.map((o, i) => (
          <li
            key={o.value}
            id={optionId(i)}
            role="option"
            aria-selected={i === active}
            aria-disabled={o.disabled || undefined}
            onMouseMove={() => setActive(i)}
            onMouseDown={(e) => e.preventDefault()} // keep focus in the input
            onClick={() => choose(o)}
            className={cn(
              'flex cursor-pointer flex-col rounded-control px-2 py-1.5 text-body',
              i === active && 'bg-accent',
              o.disabled && 'cursor-not-allowed opacity-50',
              o.value === selectedValue && 'font-medium',
            )}
          >
            <span className="truncate">{o.label}</span>
            {o.description && <span className="truncate text-label text-muted-foreground">{o.description}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
