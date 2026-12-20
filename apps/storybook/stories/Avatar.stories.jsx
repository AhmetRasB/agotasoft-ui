import { Avatar } from '@agotasoft/ui';

export default { title: 'Core/Avatar', component: Avatar };

export const Sizes = {
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Agota Tekstil A.Ş." size="sm" />
      <Avatar name="Agota Tekstil A.Ş." />
      <Avatar name="Agota Tekstil A.Ş." size="lg" />
      <span className="flex items-center gap-2 text-body">
        <Avatar name="ilker şahin" aria-hidden />
        ilker şahin
      </span>
    </div>
  ),
};
