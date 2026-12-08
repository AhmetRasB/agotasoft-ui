import { Switch } from '@agotasoft/ui';
import { useState } from 'react';

export default { title: 'Forms/Switch', component: Switch };

export const Default = {
  render: function Render() {
    const [auto, setAuto] = useState(true);
    const [digest, setDigest] = useState(false);
    return (
      <div className="flex max-w-sm flex-col gap-4">
        <Switch label="Otomatik gönder" hint="Onaylanan faturalar hemen gönderilir." checked={auto} onCheckedChange={setAuto} />
        <Switch label="Günlük özet e-postası" checked={digest} onCheckedChange={setDigest} />
        <Switch label="Banka entegrasyonu" disabled />
      </div>
    );
  },
};
