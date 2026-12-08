import { useId, useState, type DragEvent, type ReactNode } from 'react';
import { CircleAlert, CircleCheck, FileText, Upload, X } from 'lucide-react';
import { cn } from './cn.js';
import { useFieldProps } from './FormField.js';
import { formatNumber } from './format.js';
import { useLocale } from './locale.js';

export interface UploadItem {
  id: string;
  name: string;
  /** Bytes. */
  size: number;
  status: 'uploading' | 'done' | 'error';
  /** 0–1 while uploading; omit when unknown. */
  progress?: number;
  /** Shown when `status` is `error`, e.g. the server's message. */
  error?: ReactNode;
}

export interface FileUploadProps {
  /** Files chosen or dropped that passed `accept` and `maxSize`. Start uploading them and add them to `items`. */
  onFilesAdd: (files: File[]) => void;
  /** Files in the list, with their upload state (controlled). */
  items?: UploadItem[];
  /** Removes or cancels one item. Without it, items have no remove button. */
  onRemove?: (id: string) => void;
  /** Same format as the input attribute: `.xml,application/xml`, `image/*`. */
  accept?: string;
  multiple?: boolean;
  /** Largest file in bytes. */
  maxSize?: number;
  /** Extra line in the drop zone, e.g. "XML, en fazla 10 MB". */
  hint?: ReactNode;
  disabled?: boolean;
  /** Input id; inside `FormField` it comes from the field. */
  id?: string;
  className?: string;
}

/** `12,4 KB`, `1,2 MB` in the locale's number format. */
export function formatBytes(bytes: number, locale?: string): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let v = bytes;
  let u = 0;
  while (v >= 1024 && u < units.length - 1) {
    v /= 1024;
    u++;
  }
  return `${formatNumber(v, { digits: u === 0 ? 0 : 1, locale })} ${units[u]}`;
}

/** Whether a file matches an `accept` list (extensions, exact MIME types, `type/*`). */
export function acceptsFile(file: { name: string; type: string }, accept?: string): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(',')
    .map((a) => a.trim().toLowerCase())
    .some((a) => (a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a));
}

/** Drop zone with a real "Dosya seç" button, client-side type and size checks, and a list with progress and errors per file. */
export function FileUpload({ onFilesAdd, items = [], onRemove, accept, multiple, maxSize, hint, disabled: disabledProp, id, className }: FileUploadProps) {
  const field = useFieldProps<{ id?: string; disabled?: boolean; required?: boolean; 'aria-describedby'?: string; 'aria-invalid'?: boolean }>({
    id,
    disabled: disabledProp,
  });
  const disabled = !!field.disabled;
  const { locale, messages } = useLocale();
  const auto = useId();
  const inputId = field.id ?? auto;
  const [over, setOver] = useState(false);
  const [rejected, setRejected] = useState<string[]>([]);

  const add = (list: FileList | null) => {
    if (!list || disabled) return;
    const files = Array.from(list).slice(0, multiple ? undefined : 1);
    const ok: File[] = [];
    const bad: string[] = [];
    for (const f of files) {
      if (!acceptsFile(f, accept)) bad.push(messages.fileTypeNotAllowed.replace('{name}', f.name));
      else if (maxSize !== undefined && f.size > maxSize)
        bad.push(messages.fileTooLarge.replace('{name}', f.name).replace('{max}', formatBytes(maxSize, locale)));
      else ok.push(f);
    }
    setRejected(bad);
    if (ok.length) onFilesAdd(ok);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    add(e.dataTransfer.files);
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cn(
          'flex flex-col items-center gap-2 rounded-card border border-dashed border-input px-4 py-6 text-center text-body transition-colors duration-150',
          over && 'border-ring bg-accent',
          disabled && 'bg-muted opacity-60',
        )}
      >
        <Upload aria-hidden className="size-5 text-muted-foreground" strokeWidth={1.5} />
        <span className="text-muted-foreground">{messages.dropFiles}</span>
        <input
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-describedby={field['aria-describedby']}
          aria-invalid={field['aria-invalid']}
          required={field.required}
          onChange={(e) => {
            add(e.target.files);
            e.target.value = ''; // the same file can be chosen again
          }}
          className="peer sr-only"
        />
        <label
          htmlFor={inputId}
          className={cn(
            'inline-flex h-7 cursor-pointer items-center rounded-control border border-input bg-card px-2.5 font-medium text-foreground hover:bg-accent',
            'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring',
            disabled && 'pointer-events-none',
          )}
        >
          {messages.chooseFiles}
        </label>
        {hint && <span className="text-label text-muted-foreground">{hint}</span>}
      </div>

      {rejected.length > 0 && (
        <ul role="alert" className="flex flex-col gap-1 text-label font-medium text-danger-fg">
          {rejected.map((r) => (
            <li key={r} className="flex items-start gap-1">
              <CircleAlert aria-hidden className="mt-px size-3.5 shrink-0" strokeWidth={1.5} />
              {r}
            </li>
          ))}
        </ul>
      )}

      {items.length > 0 && (
        <ul className="flex flex-col divide-y divide-border rounded-card border border-border bg-card">
          {items.map((it) => (
            <li key={it.id} className="flex items-center gap-3 px-3 py-2 text-body">
              {it.status === 'done' ? (
                <CircleCheck aria-hidden className="size-4 shrink-0 text-success-fg" strokeWidth={1.5} />
              ) : it.status === 'error' ? (
                <CircleAlert aria-hidden className="size-4 shrink-0 text-danger-fg" strokeWidth={1.5} />
              ) : (
                <FileText aria-hidden className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-baseline gap-2">
                  <span className="truncate">{it.name}</span>
                  <span className="shrink-0 text-label text-muted-foreground tabular-nums">{formatBytes(it.size, locale)}</span>
                </div>
                {it.status === 'uploading' && (
                  <div
                    role="progressbar"
                    aria-label={it.name}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={it.progress === undefined ? undefined : Math.round(it.progress * 100)}
                    className="h-1 overflow-hidden rounded-full bg-muted"
                  >
                    <div className="h-full bg-primary transition-[width] duration-200 motion-reduce:transition-none" style={{ width: `${Math.round((it.progress ?? 0) * 100)}%` }} />
                  </div>
                )}
                {it.status === 'error' && it.error && (
                  <span className="text-label font-medium text-danger-fg">
                    <span className="sr-only">{messages.error}: </span>
                    {it.error}
                  </span>
                )}
                {it.status === 'done' && <span className="sr-only">{messages.uploaded}</span>}
              </div>
              {onRemove && (
                <button
                  type="button"
                  aria-label={`${messages.removeFile} ${it.name}`}
                  onClick={() => onRemove(it.id)}
                  className="flex size-7 shrink-0 items-center justify-center rounded-control text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <X aria-hidden className="size-4" strokeWidth={1.5} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
