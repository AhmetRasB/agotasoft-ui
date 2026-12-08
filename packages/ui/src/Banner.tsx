import type { HTMLAttributes, ReactNode } from 'react';
import { CircleCheck, CircleX, Info, Sparkles, TriangleAlert, X } from 'lucide-react';
import { cn } from './cn.js';
import { useLocale } from './locale.js';

export type BannerTone = 'info' | 'success' | 'warning' | 'danger' | 'ai';

const TONE: Record<BannerTone, string> = {
  info: 'border-info-fg/25 bg-info-bg',
  success: 'border-success-fg/25 bg-success-bg',
  warning: 'border-warning-fg/25 bg-warning-bg',
  danger: 'border-danger-fg/25 bg-danger-bg',
  ai: 'border-ai-fg/25 bg-ai-bg',
};
const ICON_TONE: Record<BannerTone, string> = {
  info: 'text-info-fg',
  success: 'text-success-fg',
  warning: 'text-warning-fg',
  danger: 'text-danger-fg',
  ai: 'text-ai-fg',
};
const ICON = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleX, ai: Sparkles };

export interface BannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: BannerTone;
  title?: ReactNode;
  /** Buttons or links shown under the text. */
  actions?: ReactNode;
  /** Shows a close button. */
  onDismiss?: () => void;
  /** Accessible name of the close button. Default from `LocaleProvider` (`Kapat`). */
  dismissLabel?: string;
}

/** Inline message. warning and danger are announced immediately (role="alert"), others politely (role="status"). */
export function Banner({ tone = 'info', title, actions, onDismiss, dismissLabel, className, children, ...props }: BannerProps) {
  const { messages } = useLocale();
  const Icon = ICON[tone];
  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-card border p-3 text-body text-foreground', TONE[tone], className)}
      {...props}
    >
      <Icon aria-hidden className={cn('mt-0.5 size-4 shrink-0', ICON_TONE[tone])} strokeWidth={1.5} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title && <div className="font-semibold">{title}</div>}
        {children && <div>{children}</div>}
        {actions && <div className="mt-1 flex flex-wrap gap-2">{actions}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel ?? messages.close}
          className="-m-1 flex size-6 shrink-0 items-center justify-center rounded-control text-muted-foreground hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <X aria-hidden className="size-4" strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}
