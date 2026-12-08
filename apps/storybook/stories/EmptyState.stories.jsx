import { Inbox, Plus } from 'lucide-react';
import { Button, EmptyState } from '@agotasoft/ui';

export default { title: 'Core/EmptyState', component: EmptyState };

export const Default = {
  render: () => (
    <div className="max-w-xl rounded-card border border-border bg-card">
      <EmptyState
        icon={<Inbox />}
        title="No invoices yet"
        description="Create your first sales invoice or import them from a spreadsheet."
        action={<Button><Plus />New invoice</Button>}
      />
    </div>
  ),
};
