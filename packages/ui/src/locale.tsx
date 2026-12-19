import { createContext, useContext, useMemo, type ReactNode } from 'react';

/** Every built-in label in the package. Override any of them with `LocaleProvider messages` or a component prop. */
export interface Messages {
  /** Close buttons (Sheet, Banner, Toast). */
  close: string;
  /** Toast region accessible name. */
  notifications: string;
  /** DataTable totals row. */
  total: string;
  /** DataTable without rows. */
  noRecords: string;
  /** DataTable when `search` matches no rows. */
  noMatches: string;
  /** CommandPalette accessible name. */
  commandMenu: string;
  /** CommandPalette search field. */
  commandPlaceholder: string;
  /** CommandPalette and Combobox without matches. */
  noResults: string;
  /** Combobox while options load. */
  loading: string;
  loadFailed: string;
  /** ConfirmDialog cancel button. */
  cancel: string;
  /** ConfirmDialog type-to-confirm label; `{text}` is replaced. */
  typeToConfirm: string;
  /** Pagination navigation name, buttons and texts; `{…}` parts are replaced. */
  pagination: string;
  previousPage: string;
  nextPage: string;
  page: string;
  pageOf: string;
  recordRange: string;
  pageSize: string;
  /** FileUpload drop zone, button, remove button prefix, status and rejections; `{…}` parts are replaced. */
  dropFiles: string;
  chooseFiles: string;
  removeFile: string;
  uploaded: string;
  fileTooLarge: string;
  fileTypeNotAllowed: string;
  /** DatePicker empty field. */
  datePlaceholder: string;
  dateInvalid: string;
  dateTooEarly: string;
  dateTooLate: string;
  /** DatePicker calendar button and month navigation. */
  openCalendar: string;
  previousMonth: string;
  nextMonth: string;
  /** DateRangePicker field labels. */
  rangeFrom: string;
  rangeTo: string;
  /** DateRangePicker presets. */
  thisMonth: string;
  lastMonth: string;
  thisQuarter: string;
  lastQuarter: string;
  thisYear: string;
  lastYear: string;
  /** Select empty first option. */
  selectPlaceholder: string;
  /** Visually hidden prefix of error text, read before the message. */
  error: string;
  /** DataTable row checkbox, followed by the row's name. */
  selectRow: string;
  /** DataTable header checkbox. */
  selectAll: string;
  /** DataTable bulk bar; `{count}` is replaced. */
  selectedCount: string;
  /** DataTable bulk bar button. */
  clearSelection: string;
  /** DataTable `cells` status: size of the selected range; `{count}` is replaced. */
  cellCount: string;
  /** DataTable `cells` status: sum of the range; `{sum}` is replaced. */
  rangeSum: string;
  /** DataTable `cells` after Ctrl/⌘+C; `{count}` is replaced. */
  cellsCopied: string;
  /** DataTable `cells` when the clipboard refuses. */
  copyFailed: string;
  /** PageHeader breadcrumb navigation name. */
  breadcrumb: string;
  /** Sidebar locked item, read after its label. */
  locked: string;
  /** DocumentTotals group name. */
  documentTotals: string;
  /** ActionBar group name. */
  actions: string;
}

/** Built-in Turkish labels (the default). */
export const tr: Messages = {
  close: 'Kapat',
  notifications: 'Bildirimler',
  total: 'Toplam',
  noRecords: 'Kayıt yok',
  noMatches: 'Eşleşen kayıt yok',
  commandMenu: 'Komut menüsü',
  commandPlaceholder: 'Komut ya da sayfa ara…',
  noResults: 'Sonuç yok',
  loading: 'Yükleniyor…',
  loadFailed: 'Arama yapılamadı. Yeniden yazmayı deneyin.',
  cancel: 'Vazgeç',
  typeToConfirm: 'Onaylamak için {text} yazın',
  pagination: 'Sayfalama',
  previousPage: 'Önceki sayfa',
  nextPage: 'Sonraki sayfa',
  page: 'Sayfa {page}',
  pageOf: 'Sayfa {page} / {count}',
  recordRange: '{total} kayıttan {from}–{to}',
  pageSize: 'Sayfa başına',
  dropFiles: 'Dosyaları buraya sürükleyin ya da',
  chooseFiles: 'Dosya seçin',
  removeFile: 'Kaldır:',
  uploaded: 'Yüklendi',
  fileTooLarge: '{name}: {max} sınırını aşıyor',
  fileTypeNotAllowed: '{name}: bu dosya türü kabul edilmiyor',
  datePlaceholder: 'GG.AA.YYYY',
  dateInvalid: '"{text}" bir tarih değil; önceki değer korundu.',
  dateTooEarly: 'Tarih {date} ya da sonrası olmalı; önceki değer korundu.',
  dateTooLate: 'Tarih {date} ya da öncesi olmalı; önceki değer korundu.',
  openCalendar: 'Takvimi aç',
  previousMonth: 'Önceki ay',
  nextMonth: 'Sonraki ay',
  rangeFrom: 'Başlangıç',
  rangeTo: 'Bitiş',
  thisMonth: 'Bu ay',
  lastMonth: 'Geçen ay',
  thisQuarter: 'Bu çeyrek',
  lastQuarter: 'Geçen çeyrek',
  thisYear: 'Bu yıl',
  lastYear: 'Geçen yıl',
  selectPlaceholder: 'Seçin',
  error: 'Hata',
  selectRow: 'Seç:',
  selectAll: 'Tümünü seç',
  selectedCount: '{count} seçili',
  clearSelection: 'Seçimi kaldır',
  cellCount: '{count} hücre',
  rangeSum: 'Toplam {sum}',
  cellsCopied: '{count} hücre kopyalandı',
  copyFailed: 'Panoya kopyalanamadı',
  breadcrumb: 'Sayfa yolu',
  locked: 'Kilitli',
  documentTotals: 'Belge toplamları',
  actions: 'Eylemler',
};

/** Built-in English labels; the base for every locale whose language is not Turkish. */
export const en: Messages = {
  close: 'Close',
  notifications: 'Notifications',
  total: 'Total',
  noRecords: 'No records',
  noMatches: 'No matching records',
  commandMenu: 'Command menu',
  commandPlaceholder: 'Search commands or pages…',
  noResults: 'No results',
  loading: 'Loading…',
  loadFailed: 'Search failed. Try typing again.',
  cancel: 'Cancel',
  typeToConfirm: 'Type {text} to confirm',
  pagination: 'Pagination',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  page: 'Page {page}',
  pageOf: 'Page {page} of {count}',
  recordRange: '{from}–{to} of {total}',
  pageSize: 'Per page',
  dropFiles: 'Drag files here or',
  chooseFiles: 'Choose files',
  removeFile: 'Remove:',
  uploaded: 'Uploaded',
  fileTooLarge: '{name}: larger than {max}',
  fileTypeNotAllowed: '{name}: this file type is not allowed',
  datePlaceholder: 'MM/DD/YYYY',
  dateInvalid: '"{text}" is not a date; the previous value was kept.',
  dateTooEarly: 'The date must be {date} or later; the previous value was kept.',
  dateTooLate: 'The date must be {date} or earlier; the previous value was kept.',
  openCalendar: 'Open calendar',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  rangeFrom: 'From',
  rangeTo: 'To',
  thisMonth: 'This month',
  lastMonth: 'Last month',
  thisQuarter: 'This quarter',
  lastQuarter: 'Last quarter',
  thisYear: 'This year',
  lastYear: 'Last year',
  selectPlaceholder: 'Select',
  error: 'Error',
  selectRow: 'Select:',
  selectAll: 'Select all',
  selectedCount: '{count} selected',
  clearSelection: 'Clear selection',
  cellCount: '{count} cells',
  rangeSum: 'Sum {sum}',
  cellsCopied: '{count} cells copied',
  copyFailed: 'Could not copy to the clipboard',
  breadcrumb: 'Breadcrumb',
  locked: 'Locked',
  documentTotals: 'Document totals',
  actions: 'Actions',
};

export const DEFAULT_LOCALE = 'tr-TR';

export interface LocaleValue {
  /** BCP 47 tag used by formatters and sorting, e.g. `tr-TR`, `en-US`. */
  locale: string;
  messages: Messages;
}

const LocaleContext = createContext<LocaleValue>({ locale: DEFAULT_LOCALE, messages: tr });

/** The built-in label set for a locale: Turkish for `tr`, English for everything else. */
export function messagesFor(locale: string): Messages {
  return locale.toLowerCase().split('-')[0] === 'tr' ? tr : en;
}

export interface LocaleProviderProps {
  /** BCP 47 tag. Default `tr-TR`. Keep `<html lang>` in sync with it. */
  locale?: string;
  /** Overrides for built-in labels, e.g. from i18next: `{ close: t('Kapat') }`. */
  messages?: Partial<Messages>;
  children?: ReactNode;
}

/** Sets the locale and built-in labels for every component below it. Without it: Turkish labels, `tr-TR` formats. */
export function LocaleProvider({ locale = DEFAULT_LOCALE, messages, children }: LocaleProviderProps) {
  const value = useMemo<LocaleValue>(() => ({ locale, messages: { ...messagesFor(locale), ...messages } }), [locale, messages]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/** Current locale and labels, for product components that want the same strings as the package. */
export function useLocale(): LocaleValue {
  return useContext(LocaleContext);
}
