import { StatusChip } from '@agotasoft/ui';

export default { title: 'Core/StatusChip', component: StatusChip };

export const All = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <StatusChip status="success">Paid</StatusChip>
      <StatusChip status="warning">Partially paid</StatusChip>
      <StatusChip status="danger">Overdue</StatusChip>
      <StatusChip status="idle">Draft</StatusChip>
      <StatusChip status="info">Sent to portal</StatusChip>
      <StatusChip status="ai">AI suggestion</StatusChip>
    </div>
  ),
};
