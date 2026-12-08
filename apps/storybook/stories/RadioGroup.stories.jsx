import { RadioGroup } from '@agotasoft/ui';
import { useState } from 'react';

export default { title: 'Forms/RadioGroup', component: RadioGroup };

export const Default = {
  render: function Render() {
    const [type, setType] = useState('satis');
    return (
      <div className="flex max-w-md flex-col gap-6">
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
        <RadioGroup
          legend="Teslimat"
          name="delivery"
          required
          error="Teslimat şekli seçin"
          options={[
            { value: 'kargo', label: 'Kargo', hint: '2–3 iş günü' },
            { value: 'magaza', label: 'Mağazadan teslim' },
          ]}
        />
      </div>
    );
  },
};
