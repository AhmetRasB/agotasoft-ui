import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CircleCheck, CircleX, Info, TriangleAlert, X } from 'lucide-react';
import { cn } from './cn.js';
import { useLocale } from './locale.js';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';

export interface ToastAction {
  /** Short imperative verb: "Geri al", "Göster". */
  label: string;
  /** Runs, then the toast closes. */
  onClick: () => void;
}

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  /** One action, e.g. undo. Adds a visible 10 s countdown (ADR-0001 D14). */
  action?: ToastAction;
  /** Milliseconds before it closes. Default 5000, or 10000 with an action. `Infinity` keeps it until closed. */
  duration?: number;
  /** Showing a toast with the same id replaces it and restarts its timer. */
  id?: string;
}

export interface ToastApi {
  /** Shows a toast and returns its id. A string is shorthand for `{ title }`. */
  show: (toast: ToastOptions | string) => string;
  /** Closes one toast, or all without an id. */
  dismiss: (id?: string) => void;
}

interface Item extends ToastOptions {
  id: string;
  key: number;
  duration: number;
}

const ICON = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleX };
const ICON_TONE: Record<ToastTone, string> = {
  info: 'text-info-fg',
  success: 'text-success-fg',
  warning: 'text-warning-fg',
  danger: 'text-danger-fg',
};

const ToastContext = createContext<ToastApi | null>(null);

export interface ToastProviderProps {
  /** Most toasts on screen; older ones close first. Default 3. */
  max?: number;
  /** Extra classes for the region, e.g. `max-md:bottom-20` above a `MobileTabBar`. */
  regionClassName?: string;
  children?: ReactNode;
}

/** One toast region for the whole app, bottom right. Put it once at the root, inside `LocaleProvider` if you have one. */
export function ToastProvider({ max = 3, regionClassName, children }: ToastProviderProps) {
  const { messages } = useLocale();
  const [items, setItems] = useState<Item[]>([]);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const seq = useRef(0);
  const region = useRef<HTMLOListElement>(null);
  // Announced through two hidden live regions: danger interrupts (assertive), the rest waits (polite).
  const [said, setSaid] = useState<{ key: number; urgent: boolean; title: ReactNode; description?: ReactNode } | null>(null);

  useEffect(() => {
    const sync = () => setHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  // A closed toast takes focus or the pointer with it without blur/leave events; resync so timers do not stay paused.
  useEffect(() => {
    if (!region.current?.contains(document.activeElement)) setFocused(false);
    if (!items.length) setHovered(false);
  }, [items]);

  const dismiss = useCallback((id?: string) => setItems((list) => (id === undefined ? [] : list.filter((t) => t.id !== id))), []);

  const api = useMemo<ToastApi>(
    () => ({
      show(input) {
        const o = typeof input === 'string' ? { title: input } : input;
        const key = ++seq.current;
        const id = o.id ?? `toast-${key}`;
        const item: Item = { ...o, id, key, duration: o.duration ?? (o.action ? 10_000 : 5_000) };
        setItems((list) => [...list.filter((t) => t.id !== id), item].slice(-max));
        setSaid({ key, urgent: o.tone === 'danger', title: o.title, description: o.description });
        return id;
      },
      dismiss,
    }),
    [dismiss, max],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {(['polite', 'assertive'] as const).map((live) => (
        <div key={live} aria-live={live} aria-atomic="true" className="sr-only">
          {said && said.urgent === (live === 'assertive') && (
            <span key={said.key}>
              {said.title}
              {said.description ? '. ' : ''}
              {said.description}
            </span>
          )}
        </div>
      ))}
      <ol
        ref={region}
        aria-label={messages.notifications}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
        }}
        className={cn(
          'pointer-events-none fixed right-4 bottom-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2',
          regionClassName,
        )}
      >
        {items.map((t) => (
          <ToastItem key={t.key} toast={t} paused={hovered || focused || hidden} onClose={dismiss} closeLabel={messages.close} />
        ))}
      </ol>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, paused, onClose, closeLabel }: { toast: Item; paused: boolean; onClose: (id: string) => void; closeLabel: string }) {
  const { id, title, description, tone = 'info', action, duration } = toast;
  const bar = useRef<HTMLDivElement>(null);
  const timer = useRef<Animation | null>(null);
  const Icon = ICON[tone];

  // The countdown bar's animation is the timer: pausing it pauses the toast.
  useEffect(() => {
    const el = bar.current;
    if (!el || !Number.isFinite(duration)) return;
    if (typeof el.animate !== 'function') {
      const t = setTimeout(() => onClose(id), duration); // test environments without Web Animations
      return () => clearTimeout(t);
    }
    const a = el.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration, easing: 'linear', fill: 'forwards' });
    a.onfinish = () => onClose(id);
    timer.current = a;
    return () => {
      a.onfinish = null;
      a.cancel();
      timer.current = null;
    };
  }, [id, duration, onClose]);

  useEffect(() => {
    const a = timer.current;
    if (!a) return;
    if (paused) a.pause();
    else if (a.playState === 'paused') a.play();
  }, [paused]);

  return (
    <li
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose(id);
      }}
      className="pointer-events-auto relative flex gap-3 overflow-hidden rounded-card border border-border bg-card p-3 text-body text-card-foreground shadow-popover"
    >
      <Icon aria-hidden className={cn('mt-0.5 size-4 shrink-0', ICON_TONE[tone])} strokeWidth={1.5} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="font-medium">{title}</div>
        {description && <div className="text-muted-foreground">{description}</div>}
      </div>
      {action && (
        <button
          type="button"
          onClick={() => {
            action.onClick();
            onClose(id);
          }}
          className="-my-1 h-7 shrink-0 rounded-control px-2 font-medium text-primary hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          {action.label}
        </button>
      )}
      <button
        type="button"
        onClick={() => onClose(id)}
        aria-label={closeLabel}
        className="-m-1 flex size-6 shrink-0 items-center justify-center rounded-control text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <X aria-hidden className="size-4" strokeWidth={1.5} />
      </button>
      <div
        ref={bar}
        aria-hidden
        className={cn('absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary', (!action || !Number.isFinite(duration)) && 'invisible', 'motion-reduce:invisible')}
      />
    </li>
  );
}

/** `show` and `dismiss` for the nearest `ToastProvider`. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast: wrap the app in <ToastProvider>.');
  return api;
}
