import { DocumentTotals } from '@agotasoft/ui';

export function Example({ subtotal, vat, withholding, total }: { subtotal: string; vat: string; withholding: string; total: string }) {
  return (
    <DocumentTotals
      sticky
      lines={[
        { label: 'Ara toplam', value: subtotal },
        { label: 'KDV (%20)', value: vat },
        { label: 'Tevkifat (5/10)', value: withholding },
      ]}
      total={{ label: 'Genel toplam', value: total }}
    />
  );
}
