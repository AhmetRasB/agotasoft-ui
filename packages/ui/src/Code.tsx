import type { HTMLAttributes } from 'react';
import { cn } from './cn.js';

/** Identifiers such as document numbers, tax IDs and account codes, in the mono face (D9). */
export function Code({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <code className={cn('font-mono whitespace-nowrap', className)} {...props} />;
}
