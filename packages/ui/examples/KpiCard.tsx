import { KpiCard, Money } from '@agotasoft/ui';

export function Example() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <KpiCard label="Bu ay ciro" value={<Money value={482350} cents={false} />} delta={0.124} hint="geçen aya göre" />
      <KpiCard label="Vadesi geçen alacak" value={<Money value={61200} cents={false} />} delta={0.08} goodWhen="down" hint="geçen aya göre" />
    </div>
  );
}
