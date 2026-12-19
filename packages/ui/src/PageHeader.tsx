import { createElement, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from './cn.js';
import type { RenderLink } from './link.js';
import { useLocale } from './locale.js';

export interface Crumb {
  label: string;
  /** Leave out for a crumb that is not a page of its own (a module group). */
  href?: string;
}

export interface PageHeaderProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title' | 'children'> {
  /** The page name; rendered as the page's heading. */
  title: ReactNode;
  /** Parent pages, outermost first, without the current page (the title is the last step). */
  breadcrumbs?: Crumb[];
  /** Short muted text after the title: a count or scope, e.g. `64 aktif cari`. */
  description?: ReactNode;
  /** The page's state, usually one `StatusChip`. */
  status?: ReactNode;
  /** Right-aligned buttons; at most one primary. */
  actions?: ReactNode;
  /** Heading level of the title. Default 1. */
  level?: 1 | 2;
  renderLink?: RenderLink;
  /** Accessible name of the breadcrumb navigation. Default from `LocaleProvider` (`Sayfa yolu`). */
  breadcrumbLabel?: string;
}

const defaultLink: RenderLink = (p) => createElement('a', p);

const CRUMB_LINK =
  'rounded-control text-muted-foreground hover:text-foreground hover:underline ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

/** One row at the top of a page: breadcrumb, title, scope text, status chip and the page's actions. */
export function PageHeader({
  title,
  breadcrumbs,
  description,
  status,
  actions,
  level = 1,
  renderLink = defaultLink,
  breadcrumbLabel,
  className,
  ...rest
}: PageHeaderProps) {
  const { messages } = useLocale();
  const Heading = level === 1 ? 'h1' : 'h2';
  return (
    <div className={cn('flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2', className)} {...rest}>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <div className="flex min-w-0 flex-wrap items-center gap-1">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label={breadcrumbLabel ?? messages.breadcrumb} className="shrink-0">
            <ol className="flex items-center gap-1 whitespace-nowrap text-body">
              {breadcrumbs.map((c, i) => (
                <li key={`${i}-${c.label}`} className="flex items-center gap-1">
                  {c.href ? (
                    renderLink({ href: c.href, className: CRUMB_LINK, children: c.label })
                  ) : (
                    <span className="text-muted-foreground">{c.label}</span>
                  )}
                  <ChevronRight aria-hidden className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
                </li>
              ))}
            </ol>
          </nav>
        )}
        <Heading className="min-w-0 truncate text-section font-semibold text-foreground">{title}</Heading>
        </div>
        {description && (
          <span className="flex items-center gap-3 text-body text-muted-foreground">
            <span aria-hidden className="h-4 w-px bg-border" />
            {description}
          </span>
        )}
        {status}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
