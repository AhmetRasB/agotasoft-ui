import { useState, type HTMLAttributes } from 'react';
import { cn } from './cn.js';

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Person or company name. Gives the initials and the accessible name. */
  name: string;
  /** Optional picture; initials show if it is missing or fails to load. */
  src?: string;
  /** `sm` 20 px, `md` 24 px (default), `lg` 32 px. */
  size?: 'sm' | 'md' | 'lg';
}

const SIZES = { sm: 'size-5 text-label', md: 'size-6 text-label', lg: 'size-8 text-body' } as const;

/** First letters of the first two words, Turkish upper case: `Agota Tekstil A.Ş.` → `AT`, `ahmet r.` → `AR`, `İnci` → `İ`. */
export function initials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+/u, ''))
    .filter(Boolean);
  return words
    .slice(0, 2)
    .map((w) => [...w][0])
    .join('')
    .toLocaleUpperCase('tr-TR');
}

/**
 * Initials (or a picture) for a person or company: account and company switchers, assignees. Neutral colours only (D1, no
 * generated hues). Next to a visible name, pass `aria-hidden` so the name is not read twice.
 */
export function Avatar({ name, src, size = 'md', className, ...rest }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const hidden = rest['aria-hidden'] === true || rest['aria-hidden'] === 'true';
  return (
    <span
      role={hidden ? undefined : 'img'}
      aria-label={hidden ? undefined : name}
      title={hidden ? undefined : name}
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-badge border border-border bg-muted font-medium text-foreground',
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {src && !failed ? <img src={src} alt="" className="size-full object-cover" onError={() => setFailed(true)} /> : initials(name)}
    </span>
  );
}
