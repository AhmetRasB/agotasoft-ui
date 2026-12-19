import { createElement, type ReactNode } from 'react';
import { cn } from './cn.js';
import type { RenderLink } from './link.js';

export interface TabBarItem {
  id: string;
  label: string;
  /** Page link. Leave out and give `onSelect` for an action tab (Daha fazla, Ara). */
  href?: string;
  /** Action tab: rendered as a button. Ignored when `href` is set. */
  onSelect?: () => void;
  icon: ReactNode;
  /** Small count shown on the icon. */
  badge?: number;
}

export interface MobileTabBarProps {
  /** 3 to 5 items. */
  items: TabBarItem[];
  activeId?: string;
  renderLink?: RenderLink;
  label?: string;
  className?: string;
}

const defaultLink: RenderLink = (p) => createElement('a', p);

const tabClass = (active: boolean) =>
  cn(
    'flex h-14 w-full flex-col items-center justify-center gap-0.5 text-label focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
    '[&_svg]:size-5 [&_svg]:stroke-[1.5]',
    active ? 'font-medium text-foreground' : 'text-muted-foreground',
  );

const content = (item: TabBarItem) => (
  <>
    <span className="relative">
      {item.icon}
      {!!item.badge && (
        <span className="absolute -top-1 -right-2.5 min-w-4 rounded-full bg-danger-fg px-1 text-center text-[0.625rem] leading-4 font-semibold text-white tabular-nums">
          {item.badge > 99 ? '99+' : item.badge}
        </span>
      )}
    </span>
    <span>{item.label}</span>
  </>
);

/** Bottom navigation for phones; respects the home-indicator safe area. Hide it on wide screens with `className="md:hidden"`. */
export function MobileTabBar({ items, activeId, renderLink = defaultLink, label = 'Alt menü', className }: MobileTabBarProps) {
  return (
    <nav aria-label={label} className={cn('border-t border-border bg-card pb-[env(safe-area-inset-bottom)]', className)}>
      <ul className="flex">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id} className="flex-1">
              {item.href !== undefined || !item.onSelect
                ? renderLink({
                    href: item.href ?? '#',
                    'aria-current': active ? 'page' : undefined,
                    className: tabClass(active),
                    children: content(item),
                  })
                : (
                  <button type="button" onClick={item.onSelect} className={tabClass(active)}>
                    {content(item)}
                  </button>
                )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
