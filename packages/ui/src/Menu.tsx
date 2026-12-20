import { createElement, Fragment, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { cn } from './cn.js';
import type { LinkRenderProps } from './link.js';

export interface MenuItem {
  id: string;
  label: ReactNode;
  /** Plain text of the label, for type-ahead when `label` is not a string. */
  textValue?: string;
  icon?: ReactNode;
  /** Set on every item of a choice (company, branch, period): the items become radio items and the checked one shows a tick. */
  checked?: boolean;
  disabled?: boolean;
  /** Destructive action (Çıkış yap, Sil): danger text colour. */
  danger?: boolean;
  /** Navigation item: rendered as a real link (through `renderLink`), so middle-click and "open in new tab" work. */
  href?: string;
  /** Runs on pick; with `href` it runs before the link navigates. */
  onSelect?: () => void;
}

/** What `renderLink` gets for a link item: the usual link props plus the menu item's own. Spread them all onto the link. */
export interface MenuLinkRenderProps extends LinkRenderProps {
  role: 'menuitem' | 'menuitemradio';
  'aria-checked'?: boolean;
  tabIndex: -1;
  ref: (el: HTMLElement | null) => void;
  onClick: () => void;
  onPointerMove: () => void;
}

export interface MenuSeparator {
  separator: true;
  id?: string;
}

export type MenuEntry = MenuItem | MenuSeparator;

export interface MenuProps {
  /** Content of the trigger button: text, or an Avatar and a name. */
  trigger: ReactNode;
  /** Accessible name of the trigger when its content is not enough (an icon only, or a name that needs context: `Şirket: Agota Tekstil`). */
  label?: string;
  items: MenuEntry[];
  /**
   * `block`: full-width control with an up/down chevron (switchers in a sidebar). `button`: fits its content (default). `ghost`: no border
   * (user menu). `icon`: square, no chevron, for a "…" overflow menu; pass the icon as `trigger` and a `label` (`Diğer işlemler`).
   */
  variant?: 'button' | 'block' | 'ghost' | 'icon';
  /** Which edge of the trigger the menu lines up with. Default `start`. */
  align?: 'start' | 'end';
  /** Opens above the trigger (a menu in a sidebar footer). */
  side?: 'bottom' | 'top';
  /**
   * Router link for items with `href`, e.g. `(p) => <Link {...p} to={p.href} />`. It must pass every prop it gets to the element
   * (role, tabIndex, ref, onClick): they make the link a menu item. Default: a plain <a>.
   */
  renderLink?: (props: MenuLinkRenderProps) => ReactNode;
  className?: string;
}

const defaultLink = (p: MenuLinkRenderProps) => createElement('a', p);
const isItem = (e: MenuEntry): e is MenuItem => !('separator' in e);
const textOf = (i: MenuItem) => (i.textValue ?? (typeof i.label === 'string' ? i.label : '')).toLocaleLowerCase('tr-TR');

const TRIGGER =
  'inline-flex h-(--control-h) min-w-0 items-center gap-2 rounded-control px-2 text-body text-foreground transition-colors duration-150 ' +
  'hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-expanded:bg-accent ' +
  '[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.5]';
const VARIANTS = {
  button: 'border border-border bg-card',
  block: 'w-full border border-border bg-card',
  ghost: 'border border-transparent',
  icon: 'w-(--control-h) justify-center border border-border bg-card px-0',
} as const;
const ITEM =
  'flex h-(--control-h) w-full items-center gap-2 rounded-control px-2 text-left text-body outline-none ' +
  'hover:bg-accent focus:bg-accent aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground aria-disabled:hover:bg-transparent ' +
  '[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.5]';

/**
 * Menu button (WAI-ARIA APG): a button that opens a list of actions or a choice. Arrow keys move, Home/End jump, a letter
 * jumps to the next item starting with it, Enter or Space picks, Escape closes and returns focus to the button.
 */
export function Menu({ trigger, label, items, variant = 'button', align = 'start', side = 'bottom', renderLink = defaultLink, className }: MenuProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const list = items.filter(isItem);
  const choice = list.some((i) => i.checked !== undefined);
  const enabled = list.map((i, n) => (i.disabled ? -1 : n)).filter((n) => n >= 0);

  const show = (where: 'first' | 'last' | 'checked') => {
    const checked = list.findIndex((i) => i.checked && !i.disabled);
    setActive(where === 'last' ? (enabled.at(-1) ?? -1) : where === 'checked' && checked >= 0 ? checked : (enabled[0] ?? -1));
    setOpen(true);
  };
  // Focus goes back to the button after the menu has left the DOM: WebKit can drop focus set while the clicked item is being removed.
  const refocus = useRef(false);
  const close = (back = true) => {
    refocus.current = back;
    setOpen(false);
    setActive(-1);
  };
  useEffect(() => {
    if (open || !refocus.current) return;
    refocus.current = false;
    buttonRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (open && active >= 0) itemRefs.current[active]?.focus();
  }, [open, active]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]); // oxlint-disable-line react-hooks/exhaustive-deps -- close only touches refs and setters

  const move = (step: number) => {
    if (!enabled.length) return;
    const at = enabled.indexOf(active);
    setActive(enabled[(at + step + enabled.length) % enabled.length] ?? -1);
  };
  const pick = (item: MenuItem) => {
    if (item.disabled) return;
    close();
    item.onSelect?.();
  };

  const onButtonKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      show(choice ? 'checked' : 'first');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      show('last');
    }
  };
  const onMenuKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') move(1);
    else if (e.key === 'ArrowUp') move(-1);
    else if (e.key === 'Home') setActive(enabled[0] ?? -1);
    else if (e.key === 'End') setActive(enabled.at(-1) ?? -1);
    else if (e.key === 'Escape') close();
    else if (e.key === 'Tab') return close(false);
    else if (e.key === ' ' && list[active]?.href) itemRefs.current[active]?.click(); // a link takes Enter natively, not Space (APG: both pick)
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      const ch = e.key.toLocaleLowerCase('tr-TR');
      const order = [...enabled.filter((n) => n > active), ...enabled.filter((n) => n <= active)];
      const hit = order.find((n) => { const it = list[n]; return !!it && textOf(it).startsWith(ch); });
      if (hit !== undefined) setActive(hit);
    } else return;
    e.preventDefault();
  };

  const position = new Map(list.map((it, i) => [it, i]));
  return (
    <div ref={rootRef} className={cn('relative', variant === 'block' ? 'block' : 'inline-block', className)}>
      <button
        ref={buttonRef}
        type="button"
        id={`${id}-button`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${id}-menu` : undefined}
        aria-label={label}
        onClick={() => (open ? close() : show(choice ? 'checked' : 'first'))}
        onKeyDown={onButtonKey}
        className={cn(TRIGGER, VARIANTS[variant])}
      >
        {variant === 'icon' ? (
          trigger
        ) : (
          <>
            <span className="flex min-w-0 flex-1 items-center gap-2 truncate text-left">{trigger}</span>
            {variant === 'block' ? <ChevronsUpDown aria-hidden className="text-muted-foreground" /> : <ChevronDown aria-hidden className="text-muted-foreground" />}
          </>
        )}
      </button>
      {open && (
        <div
          role="menu"
          id={`${id}-menu`}
          aria-labelledby={`${id}-button`}
          tabIndex={-1}
          onKeyDown={onMenuKey}
          className={cn(
            'absolute z-50 w-max max-w-80 min-w-full rounded-card border border-border bg-popover p-1 text-popover-foreground shadow-popover',
            side === 'top' ? 'bottom-full mb-1' : 'top-full mt-1',
            align === 'end' ? 'right-0' : 'left-0',
          )}
        >
          {items.map((e, k) => {
            if (!isItem(e)) return <div key={e.id ?? `sep-${k}`} role="separator" className="-mx-1 my-1 h-px bg-border" />;
            const at = position.get(e) ?? -1;
            const own = {
              ref: (el: HTMLElement | null) => {
                itemRefs.current[at] = el;
              },
              role: choice ? ('menuitemradio' as const) : ('menuitem' as const),
              'aria-checked': choice ? !!e.checked : undefined,
              tabIndex: -1 as const,
              onClick: () => pick(e),
              onPointerMove: () => !e.disabled && at !== active && setActive(at),
              className: cn(ITEM, e.danger && 'text-danger-fg'),
            };
            const content = (
              <>
                {e.icon}
                <span className="min-w-0 flex-1 truncate">{e.label}</span>
                {choice && <Check aria-hidden className={cn('text-primary', !e.checked && 'invisible')} />}
              </>
            );
            // A disabled link stays a button: an <a> cannot be disabled.
            if (e.href && !e.disabled) return <Fragment key={e.id}>{renderLink({ ...own, href: e.href, children: content })}</Fragment>;
            return (
              <button key={e.id} type="button" aria-disabled={e.disabled || undefined} {...own}>
                {content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
