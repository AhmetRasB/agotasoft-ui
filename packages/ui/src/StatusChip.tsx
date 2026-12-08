import type { HTMLAttributes } from 'react';
import { cn } from './cn.js';

export type Status = 'success' | 'warning' | 'danger' | 'idle' | 'info' | 'ai';

const TONE: Record<Status, string> = {
  success: 'bg-success-bg text-success-fg',
  warning: 'bg-warning-bg text-warning-fg',
  danger: 'bg-danger-bg text-danger-fg',
  idle: 'bg-idle-bg text-idle-fg',
  info: 'bg-info-bg text-info-fg',
  ai: 'bg-ai-bg text-ai-fg',
};

export interface StatusChipProps extends HTMLAttributes<HTMLSpanElement> {
  /** success: done; warning: pending, partial; danger: error, rejected, overdue; idle: draft, inactive; info; ai (D4). */
  status: Status;
}

/** Status badge: dot + text, never color alone (D4). */
export function StatusChip({ status, className, children, ...props }: StatusChipProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-badge px-2 py-0.5 text-label font-medium',
        TONE[status],
        className,
      )}
      {...props}
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />
      {children}
    </span>
  );
}
