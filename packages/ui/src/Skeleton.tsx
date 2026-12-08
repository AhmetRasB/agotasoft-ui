import { cn } from './cn.js';
import { useLocale } from './locale.js';

export interface SkeletonProps {
  /** Shape and size with classes, e.g. `h-8 w-40` or `size-10 rounded-full`; give both height and width. Default: one full-width text line. */
  className?: string;
  /** Text lines instead of one block; the last line is shorter. */
  lines?: number;
  /**
   * Announces loading once for the region (visually hidden "Yükleniyor…"). Set it on one skeleton per region,
   * or `true` for the built-in text. Other skeletons stay silent.
   */
  label?: string | boolean;
}

const BAR = 'block rounded-control bg-muted animate-pulse motion-reduce:animate-none';

/** Placeholder with the shape of content that is loading, so the layout does not jump. Decorative except for `label`. */
export function Skeleton({ className, lines, label }: SkeletonProps) {
  const { messages } = useLocale();
  const text = label === true ? messages.loading : label || undefined;
  const shape = lines ? (
    <span aria-hidden className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className={cn(BAR, 'h-3.5', i === lines - 1 && lines > 1 ? 'w-3/5' : 'w-full')} />
      ))}
    </span>
  ) : (
    <span aria-hidden className={cn(BAR, className ?? 'h-3.5 w-full')} />
  );
  if (!text) return shape;
  return (
    <>
      <span role="status" className="sr-only">
        {text}
      </span>
      {shape}
    </>
  );
}
