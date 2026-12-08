import { Switch } from '@agotasoft/ui';
import { useState } from 'react';

export function Example() {
  const [auto, setAuto] = useState(true);
  return <Switch label="Otomatik gönder" hint="Onaylanan faturalar hemen gönderilir." checked={auto} onCheckedChange={setAuto} />;
}
