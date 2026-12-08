import { RadioGroup } from '@agotasoft/ui';
import { useState } from 'react';

export function Example() {
  const [type, setType] = useState('satis');
  return (
    <RadioGroup
      legend="Fatura tipi"
      name="type"
      value={type}
      onValueChange={setType}
      orientation="horizontal"
      options={[
        { value: 'satis', label: 'Satış' },
        { value: 'iade', label: 'İade' },
        { value: 'tevkifat', label: 'Tevkifat' },
      ]}
    />
  );
}
