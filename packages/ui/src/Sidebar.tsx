import { createElement, useState, type ReactNode } from 'react';
import { ChevronRight, Lock } from 'lucide-react';
import { cn } from './cn.js';
import type { RenderLink } from './link.js';
import { useLocale } from './locale.js';

export interface SidebarItem {
  id: string;
  label: string;
  href?: string;
  icon?: ReactNode;
  /** Small trailing count, e.g. pending approvals. */
  badge?: ReactNode;
  /** Second level. A parent with children toggles instead of navigating. */
  items?: SidebarItem[];
  /** Shown but not usable (a module not in the plan): lock icon, no link, no children. */
  locked?: boolean;
  /** Why it is locked; read by screen readers and shown on hover. Default from `LocaleProvider` (`Kilitli`). */
  lockedReason?: string;
}

export interface SidebarSection {
  title?: string;
  items: SidebarItem[];
}

export interface SidebarProps {
  sections: SidebarSection[];
  /** id of the current page's item. */
  activeId?: string;
  header?: ReactNode;
  footer?: ReactNode;
  renderLink?: RenderLink;
  /** Accessible name of the navigation landmark. Default `Ana menü`. */
  label?: string;
  className?: string;
}

const defaultLink: RenderLink = (p) => createElement('a', p);

// Row height follows density (`--control-h`: 28 / 32 / 36 px, D11). The transparent border keeps the active item's frame from shifting the text.
const ROW =
  'flex h-(--control-h) w-full items-center gap-2 rounded-control border px-2 text-body text-foreground transition-colors duration-150 ' +
  'hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring ' +
  '[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.5]';

const LOCKED =
  'flex h-(--control-h) w-full cursor-not-allowed items-center gap-2 rounded-control border border-transparent px-2 text-body text-muted-foreground ' +
  '[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.5]';

/** The current page: framed in the primary colour, at any depth (Stitch shell). Text stays foreground: cobalt text on the tint fails AA (D15). */
const ACTIVE = 'border-primary bg-accent font-medium hover:bg-accent';
// One border colour per state: two colour classes on one element resolve by stylesheet order, not class order.
const IDLE = 'border-transparent';

const contains = (item: SidebarItem, id?: string): boolean => !!id && (item.id === id || !!item.items?.some((c) => contains(c, id)));

function Row({ item, activeId, renderLink, depth }: { item: SidebarItem; activeId?: string; renderLink: RenderLink; depth: number }) {
  const [expanded, setExpanded] = useState(() => contains(item, activeId));
  const { messages } = useLocale();
  const active = item.id === activeId;
  if (item.locked) {
    const reason = item.lockedReason ?? messages.locked;
    return (
      <li>
        <span aria-disabled="true" title={reason} className={LOCKED}>
          {depth === 0 && item.icon}
          <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
          <Lock aria-hidden />
          <span className="sr-only">, {reason}</span>
        </span>
      </li>
    );
  }
  const inner = (
    <>
      {depth === 0 && item.icon}
      <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
      {item.badge !== undefined && <span className="text-label tabular-nums text-muted-foreground">{item.badge}</span>}
    </>
  );
  if (item.items?.length) {
    return (
      <li>
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded((e) => !e)} className={cn(ROW, IDLE)}>
          {inner}
          <ChevronRight aria-hidden className={cn('transition-transform duration-150', expanded && 'rotate-90')} />
        </button>
        {expanded && (
          <ul className="mt-0.5 ml-4 flex flex-col gap-0.5 border-l border-border pl-2">
            {item.items.map((c) => (
              <Row key={c.id} item={c} activeId={activeId} renderLink={renderLink} depth={depth + 1} />
            ))}
          </ul>
        )}
      </li>
    );
  }
  return (
    <li>
      {renderLink({
        href: item.href ?? '#',
        className: cn(ROW, active ? ACTIVE : IDLE),
        'aria-current': active ? 'page' : undefined,
        children: inner,
      })}
    </li>
  );
}

/**
 * App navigation: sections, up to two levels, icons on the first level (D13). Spacing follows density: rows `--control-h`,
 * header, footer and section gaps `--cell-px` (compact is the tight Stitch shell).
 */
export function Sidebar({ sections, activeId, header, footer, renderLink = defaultLink, label = 'Ana menü', className }: SidebarProps) {
  return (
    <aside className={cn('flex h-full w-60 flex-col border-r border-border bg-card', className)}>
      {header && <div className="border-b border-border px-3 py-(--cell-px)">{header}</div>}
      <nav aria-label={label} className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        {sections.map((s, i) => (
          <div key={s.title ?? i} className={cn(i > 0 && 'mt-[calc(var(--cell-px)+4px)]')}>
            {s.title && <div className="px-2 pb-1 text-label font-medium text-muted-foreground">{s.title}</div>}
            <ul className="flex flex-col gap-0.5">
              {s.items.map((item) => (
                <Row key={item.id} item={item} activeId={activeId} renderLink={renderLink} depth={0} />
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {footer && <div className="border-t border-border px-3 py-(--cell-px)">{footer}</div>}
    </aside>
  );
}
