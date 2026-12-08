import { Banner, Button, Checkbox, FormField, RadioGroup, Select, TextArea, TextField } from '@agotasoft/ui';
import { useEffect, useRef, useState, type FormEvent } from 'react';

// Recipe: a form with validation on submit. Errors appear only after the first submit, under each field,
// and focus moves to the first invalid field. Replace `save` with your API call.
type Errors = Partial<Record<'title' | 'taxNo' | 'office' | 'email' | 'kind', string>>;

const OFFICES = [
  { value: 'kadikoy', label: 'Kadıköy' },
  { value: 'besiktas', label: 'Beşiktaş' },
  { value: 'cankaya', label: 'Çankaya' },
  { value: 'konak', label: 'Konak' },
];

function validate(data: FormData): Errors {
  const errors: Errors = {};
  const title = String(data.get('title') ?? '').trim();
  const taxNo = String(data.get('taxNo') ?? '').trim();
  const email = String(data.get('email') ?? '').trim();
  if (!title) errors.title = 'Unvan yazın';
  if (!/^\d{10}$/.test(taxNo)) errors.taxNo = 'Vergi no 10 haneli olmalı';
  if (!data.get('office')) errors.office = 'Vergi dairesi seçin';
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'E-posta adresi geçerli değil';
  if (!data.get('kind')) errors.kind = 'Cari tipini seçin';
  return errors;
}

export function FormWithValidation({ save }: { save?: (data: FormData) => Promise<void> }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // After a failed submit, move focus to the first invalid field.
  useEffect(() => {
    if (attempt) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [attempt]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget; // React clears currentTarget after the handler's first await
    const data = new FormData(form);
    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length) {
      setAttempt((n) => n + 1);
      return;
    }
    setPending(true);
    await save?.(data);
    setPending(false);
    setSaved(String(data.get('title')));
    form.reset();
  }

  return (
    <section className="flex max-w-xl flex-col gap-4">
      <h1 className="text-page font-semibold">Yeni cari</h1>
      {saved && (
        <Banner tone="success" title="Cari kaydedildi" onDismiss={() => setSaved(null)}>
          {saved} cari listesine eklendi.
        </Banner>
      )}
      <form ref={formRef} noValidate onSubmit={onSubmit} className="flex flex-col gap-5 rounded-card border border-border bg-card p-5">
        <FormField label="Unvan" hint="Faturada görünen ad" error={errors.title} required>
          <TextField name="title" autoComplete="organization" />
        </FormField>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Vergi no" error={errors.taxNo} required>
            <TextField name="taxNo" inputMode="numeric" maxLength={10} autoComplete="off" />
          </FormField>
          <FormField label="Vergi dairesi" error={errors.office} required>
            <Select name="office" placeholder required options={OFFICES} />
          </FormField>
        </div>
        <FormField label="E-posta" hint="Faturalar bu adrese gönderilir" error={errors.email}>
          <TextField name="email" type="email" autoComplete="email" />
        </FormField>
        <RadioGroup
          legend="Cari tipi"
          name="kind"
          orientation="horizontal"
          required
          error={errors.kind}
          options={[
            { value: 'musteri', label: 'Müşteri' },
            { value: 'tedarikci', label: 'Tedarikçi' },
            { value: 'ikisi', label: 'İkisi de' },
          ]}
        />
        <Checkbox name="efatura" label="e-Fatura mükellefi" hint="Faturalar GİB üzerinden e-Fatura olarak gönderilir." />
        <FormField label="Not">
          <TextArea name="note" />
        </FormField>
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button type="reset" variant="ghost" onClick={() => setErrors({})}>
            Temizle
          </Button>
          <Button type="submit" disabled={pending}>
            Kaydet
          </Button>
        </div>
      </form>
    </section>
  );
}
