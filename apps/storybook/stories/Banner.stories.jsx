import { Banner, Button } from '@agotasoft/ui';

export default { title: 'Core/Banner', component: Banner };

export const Tones = {
  render: () => (
    <div className="flex max-w-2xl flex-col gap-3">
      <Banner tone="info" title="Period closes on 31.12.2026">Entries dated after this will need approval.</Banner>
      <Banner tone="success">Bank statement reconciled: 42 transactions matched.</Banner>
      <Banner tone="warning" title="3 invoices are waiting for approval" actions={<Button size="sm" variant="secondary">Review</Button>}>
        They will be sent to the portal once approved.
      </Banner>
      <Banner tone="danger" title="Could not reach the portal" onDismiss={() => {}}>Your changes are saved; we will retry in 5 minutes.</Banner>
      <Banner tone="ai" title="Suggested account: 770.01 General expenses">Based on 12 similar entries. You can change it before posting.</Banner>
    </div>
  ),
};
