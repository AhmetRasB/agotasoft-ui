// Recipes: common screens built only from @agotasoft/ui. The same files ship in `npx @agotasoft/create`.
import { ConfirmAction } from '../../../packages/create/template/src/recipes/ConfirmAction.tsx';
import { Dashboard } from '../../../packages/create/template/src/recipes/Dashboard.tsx';
import { ListWithDetail } from '../../../packages/create/template/src/recipes/ListWithDetail.tsx';

export default {
  title: 'Recipes/Screens',
  parameters: {
    layout: 'padded',
    docs: { description: { component: 'Screen patterns to copy: list + filter + detail sheet, dashboard, review and confirm. Source: packages/create/template/src/recipes.' } },
  },
};

export const ListAndDetailSheet = { render: () => <ListWithDetail /> };
export const DashboardPage = { name: 'Dashboard', render: () => <Dashboard /> };
export const ReviewAndConfirm = { render: () => <ConfirmAction /> };
