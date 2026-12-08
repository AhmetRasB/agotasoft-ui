import { LocaleProvider, Money, Sheet } from '@agotasoft/ui';

// English labels and en-US number formats for everything below; the currency stays TRY.
export function Example() {
  return (
    <LocaleProvider locale="en-US" messages={{ close: 'Close panel' }}>
      <Money value={1234.56} />
      <Sheet open={false} onOpenChange={() => {}} title="Invoice" />
    </LocaleProvider>
  );
}
