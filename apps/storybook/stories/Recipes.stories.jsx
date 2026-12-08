// Recipes: common screens built only from @agotasoft/ui. The same files ship in `npx @agotasoft/create`.
import { ToastProvider } from '@agotasoft/ui';
import { ConfirmAction } from '../../../packages/create/template/src/recipes/ConfirmAction.tsx';
import { Dashboard } from '../../../packages/create/template/src/recipes/Dashboard.tsx';
import { FormWithValidation } from '../../../packages/create/template/src/recipes/FormWithValidation.tsx';
import { ListWithDetail } from '../../../packages/create/template/src/recipes/ListWithDetail.tsx';

export default {
  title: 'Recipes/Screens',
  decorators: [(Story) => <ToastProvider><Story /></ToastProvider>],
  parameters: {
    layout: 'padded',
    docs: { description: { component: 'Screen patterns to copy: list + filter + detail sheet, dashboard, form with validation, review and confirm. Source: packages/create/template/src/recipes.' } },
  },
};

export const ListAndDetailSheet = { render: () => <ListWithDetail /> };
export const DashboardPage = { name: 'Dashboard', render: () => <Dashboard /> };
export const FormWithValidationPage = { name: 'Form with validation', render: () => <FormWithValidation /> };
export const ReviewAndConfirm = { render: () => <ConfirmAction /> };
