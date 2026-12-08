import { Combobox, FormField, type ComboboxOption } from '@agotasoft/ui';

const accounts: ComboboxOption[] = [
  { value: '120.01', label: 'Alıcılar', description: '120.01' },
  { value: '320.01', label: 'Satıcılar', description: '320.01' },
  { value: '770.01', label: 'Genel yönetim giderleri', description: '770.01', keywords: ['gider'] },
];

// Local list: the whole chart of accounts is small enough.
export function AccountPicker({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  return (
    <FormField label="Hesap" required>
      <Combobox options={accounts} value={value} onValueChange={onChange} name="account" placeholder="Kod ya da ad yazın" />
    </FormField>
  );
}

// Server search: customers are looked up as the user types.
export function CustomerPicker({ current }: { current?: ComboboxOption }) {
  return (
    <FormField label="Cari" hint="Unvan ya da vergi no">
      <Combobox
        name="customerId"
        defaultValue={current?.value ?? null}
        options={current ? [current] : []}
        loadOptions={async (q, signal) => {
          const res = await fetch(`/api/cariler?q=${encodeURIComponent(q)}`, { signal });
          const rows: Array<{ id: string; title: string; taxNo: string }> = await res.json();
          return rows.map((r) => ({ value: r.id, label: r.title, description: `VKN ${r.taxNo}` }));
        }}
      />
    </FormField>
  );
}
