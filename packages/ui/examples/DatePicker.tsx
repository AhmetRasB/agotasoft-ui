import { DatePicker, FormField, todayIso } from '@agotasoft/ui';

// Due date that cannot be in the past; the form receives "2026-12-05".
export function DueDate({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  return (
    <FormField label="Vade tarihi" hint="GG.AA.YYYY" required>
      <DatePicker name="due" value={value} onValueChange={onChange} min={todayIso()} />
    </FormField>
  );
}
