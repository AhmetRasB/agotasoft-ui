import type { HTMLAttributes } from 'react';
import { cn } from './cn.js';
import { useLocale } from './locale.js';

export interface ActionBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Only on narrow screens (below `md`), where the PageHeader's actions scroll away. Default true. */
  mobileOnly?: boolean;
  /** Group name for screen readers. Default from `LocaleProvider` (`Eylemler`). */
  label?: string;
}

/**
 * A bar fixed to the bottom of the scrolling page or panel with a form's actions (Vazgeç, Kaydet). On narrow screens the
 * buttons share the width. Clears the iPhone home indicator. Put it above a MobileTabBar with `className="bottom-14"`.
 */
export function ActionBar({ mobileOnly = true, label, className, children, ...props }: ActionBarProps) {
  const { messages } = useLocale();
  return (
    <div
      role="group"
      aria-label={label ?? messages.actions}
      {...props}
      className={cn(
        'sticky bottom-0 z-20 flex items-center justify-end gap-2 border-t border-border bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]',
        '*:flex-1 md:*:flex-none',
        mobileOnly && 'md:hidden',
        className,
      )}
    >
      {children}
    </div>
  );
}
