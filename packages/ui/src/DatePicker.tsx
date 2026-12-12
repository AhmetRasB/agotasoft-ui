import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type InputHTMLAttributes, type KeyboardEvent } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from './cn.js';
import { addDays, addMonths, formatIsoDate, isoToDate, parseDateInput, todayIso } from './dates.js';
import { CONTROL, useFieldProps } from './FormField.js';
import { useLocale } from './locale.js';

export interface DatePickerProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'size'> {
  /** ISO date `YYYY-MM-DD` (controlled); `null` for empty. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Earliest and latest ISO dates that can be chosen. */
  min?: string;
  max?: string;
  /** `touch`: 44 px field and calendar button for field and kiosk screens (WCAG 2.5.5). On touch screens the button's hit area is 44 px anyway. */
  size?: 'default' | 'touch';
}

const ICON_BASE =
  'flex items-center justify-center rounded-control text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 [&_svg]:size-4 [&_svg]:stroke-[1.5]';
const ICON_BUTTON = `${ICON_BASE} size-7`;

/**
 * Date input: type `05.12.2026` (or `05122026`) or pick from a keyboard-operable calendar. The value is an ISO date.
 * `ref` reaches the text input, so form libraries can focus the field when it is invalid.
 */
export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(function DatePicker(
  { value, defaultValue = null, onValueChange, min, max, name, className, placeholder, size = 'default', ...rest },
  ref,
) {
  const props = useFieldProps(rest);
  const { locale, messages } = useLocale();
  const [own, setOwn] = useState(defaultValue);
  const current = value === undefined ? own : value;
  const [text, setText] = useState<string | null>(null); // null: show the formatted value
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current!, []);
  const touch = size === 'touch';
  const toggleRef = useRef<HTMLButtonElement>(null);
  const dialogId = useId();
  const noticeId = useId();
  const [notice, setNotice] = useState<string | null>(null); // why typed text was not taken

  const inRange = (iso: string) => (!min || iso >= min) && (!max || iso <= max);
  const set = (iso: string | null) => {
    if (value === undefined) setOwn(iso);
    if (iso !== current) onValueChange?.(iso);
  };
  const commit = () => {
    if (text === null) return;
    const iso = text.trim() === '' ? null : parseDateInput(text, locale);
    // Not taken: show the last valid value again and say why, instead of reverting silently.
    if (iso === null && text.trim() !== '') {
      setNotice(messages.dateInvalid.replace('{text}', text.trim()));
      return setText(null);
    }
    if (iso && min && iso < min) {
      setNotice(messages.dateTooEarly.replace('{date}', formatIsoDate(min, locale)));
      return setText(null);
    }
    if (iso && max && iso > max) {
      setNotice(messages.dateTooLate.replace('{date}', formatIsoDate(max, locale)));
      return setText(null);
    }
    setNotice(null);
    set(iso);
    setText(null);
  };

  return (
    <div
      className={cn('relative', touch && '[--control-h:2.75rem]', className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <input
        {...props}
        aria-describedby={[props['aria-describedby'], notice ? noticeId : null].filter(Boolean).join(' ') || undefined}
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder ?? messages.datePlaceholder}
        value={text ?? (current ? formatIsoDate(current, locale) : '')}
        onChange={(e) => {
          setText(e.target.value);
          setNotice(null);
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'ArrowDown' && e.altKey) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(CONTROL, 'h-(--control-h) pl-2.5 tabular-nums', touch ? 'pr-12' : 'pr-9')}
      />
      <button
        ref={toggleRef}
        type="button"
        aria-label={messages.openCalendar}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        disabled={props.disabled}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          ICON_BASE,
          'absolute top-1/2 -translate-y-1/2',
          // 44 px hit area on touch screens without moving the 28 px button (WCAG 2.5.5).
          touch ? 'right-0 size-11' : "right-1 size-7 pointer-coarse:after:absolute pointer-coarse:after:-inset-2 pointer-coarse:after:content-['']",
        )}
      >
        <CalendarDays aria-hidden />
      </button>
      <p id={noticeId} role="status" className="mt-1 text-label text-warning-fg empty:mt-0">
        {notice}
      </p>
      {name && <input type="hidden" name={name} value={current ?? ''} />}
      {open && (
        <Calendar
          id={dialogId}
          locale={locale}
          value={current}
          inRange={inRange}
          labels={messages}
          onSelect={(iso) => {
            setNotice(null);
            set(iso);
            setText(null);
            setOpen(false);
            inputRef.current?.focus();
          }}
          onClose={() => {
            setOpen(false);
            toggleRef.current?.focus();
          }}
        />
      )}
    </div>
  );
});

interface CalendarProps {
  id: string;
  locale: string;
  value: string | null;
  inRange: (iso: string) => boolean;
  labels: { previousMonth: string; nextMonth: string };
  onSelect: (iso: string) => void;
  onClose: () => void;
}

/** Month grid in a non-modal dialog (WAI-ARIA date picker dialog pattern). Weeks start on Monday. */
function Calendar({ id, locale, value, inRange, labels, onSelect, onClose }: CalendarProps) {
  const today = todayIso();
  const [focus, setFocus] = useState(() => (value && isoToDate(value) ? value : today));
  const grid = useRef<HTMLTableElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    grid.current?.querySelector<HTMLButtonElement>(`[data-iso="${focus}"]`)?.focus({ preventScroll: !moved.current });
    moved.current = true;
  }, [focus]);

  const first = `${focus.slice(0, 7)}-01`;
  const lead = (isoToDate(first)!.getUTCDay() + 6) % 7; // days before the 1st, Monday first
  const start = addDays(first, -lead);
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...o, timeZone: 'UTC' });
  const monthName = fmt({ month: 'long', year: 'numeric' }).format(isoToDate(first)!);
  const weekdayShort = fmt({ weekday: 'short' });
  const weekdayLong = fmt({ weekday: 'long' });
  const full = fmt({ dateStyle: 'full' });

  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    const dow = (isoToDate(focus)!.getUTCDay() + 6) % 7;
    const next =
      k === 'ArrowRight' ? addDays(focus, 1)
      : k === 'ArrowLeft' ? addDays(focus, -1)
      : k === 'ArrowDown' ? addDays(focus, 7)
      : k === 'ArrowUp' ? addDays(focus, -7)
      : k === 'Home' ? addDays(focus, -dow)
      : k === 'End' ? addDays(focus, 6 - dow)
      : k === 'PageUp' ? (e.shiftKey ? addMonths(focus, -12) : addMonths(focus, -1))
      : k === 'PageDown' ? (e.shiftKey ? addMonths(focus, 12) : addMonths(focus, 1))
      : null;
    if (!next) return;
    e.preventDefault();
    setFocus(next);
  };

  return (
    <div
      id={id}
      role="dialog"
      aria-modal="false"
      aria-label={monthName}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation(); // do not close a surrounding Sheet
          onClose();
        }
      }}
      className="absolute top-full left-0 z-50 mt-1 w-72 rounded-card border border-border bg-popover p-3 text-popover-foreground shadow-popover"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <button type="button" aria-label={labels.previousMonth} onClick={() => setFocus(addMonths(focus, -1))} className={ICON_BUTTON}>
          <ChevronLeft aria-hidden />
        </button>
        <h2 aria-live="polite" className="text-body font-semibold first-letter:uppercase">
          {monthName}
        </h2>
        <button type="button" aria-label={labels.nextMonth} onClick={() => setFocus(addMonths(focus, 1))} className={ICON_BUTTON}>
          <ChevronRight aria-hidden />
        </button>
      </div>
      <table ref={grid} role="grid" aria-label={monthName} onKeyDown={onKey} className="w-full border-collapse text-center text-body">
        <thead>
          <tr>
            {days.slice(0, 7).map((d) => (
              <th key={d} scope="col" abbr={weekdayLong.format(isoToDate(d)!)} className="pb-1 text-label font-medium text-muted-foreground">
                {weekdayShort.format(isoToDate(d)!)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[0, 1, 2, 3, 4, 5].map((w) => (
            <tr key={w}>
              {days.slice(w * 7, w * 7 + 7).map((d) => {
                const outside = d.slice(0, 7) !== first.slice(0, 7);
                const selected = d === value;
                return (
                  <td key={d} role="gridcell" aria-selected={selected} className="p-0.5">
                    <button
                      type="button"
                      data-iso={d}
                      tabIndex={d === focus ? 0 : -1}
                      aria-label={full.format(isoToDate(d)!)}
                      aria-current={d === today ? 'date' : undefined}
                      disabled={!inRange(d)}
                      onClick={() => onSelect(d)}
                      className={cn(
                        'size-8 rounded-control tabular-nums focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40',
                        selected ? 'bg-foreground font-semibold text-background' : 'hover:bg-accent',
                        !selected && outside && 'text-muted-foreground',
                        d === today && !selected && 'font-semibold underline underline-offset-4',
                      )}
                    >
                      {+d.slice(8)}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
