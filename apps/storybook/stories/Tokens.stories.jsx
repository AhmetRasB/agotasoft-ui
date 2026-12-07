import tokens from '@agotasoft/tokens/tokens.json';

const colors = Object.keys(tokens.color).filter((k) => !k.startsWith('$'));
const statuses = ['success', 'warning', 'danger', 'idle', 'info', 'ai', 'confidence-high', 'confidence-medium', 'confidence-low'];
const label = {
  success: 'Paid', warning: 'Partially accepted', danger: 'Overdue', idle: 'Draft', info: 'Info', ai: 'AI suggestion',
  'confidence-high': 'High', 'confidence-medium': 'Medium', 'confidence-low': 'Low',
};

export default { title: 'Foundations/Tokens' };

export const Colors = {
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
      {colors.map((name) => (
        <div key={name} className="overflow-hidden rounded-card border border-border bg-card">
          <div className="h-12 border-b border-border" style={{ background: `var(--color-${name})` }} />
          <div className="px-2 py-1.5 font-mono text-label">{name}</div>
        </div>
      ))}
    </div>
  ),
};

export const StatusBadges = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {statuses.map((s) => (
        <span
          key={s}
          className="inline-flex items-center gap-1.5 rounded-badge px-2 py-0.5 text-label font-medium"
          style={{ color: `var(--color-${s}-fg)`, background: `var(--color-${s}-bg)` }}
        >
          <span aria-hidden className="size-1.5 rounded-full bg-current" />
          {label[s]}
        </span>
      ))}
    </div>
  ),
};

export const TypeScale = {
  render: () => (
    <div className="flex flex-col gap-2">
      <p className="text-label">12 Label: Tax ID number</p>
      <p className="text-body">13 Body: Sales invoice awaiting approval, 05.12.2026 14:32</p>
      <p className="text-form">14 Form: Customer name</p>
      <p className="text-section font-medium">15 Section: Bank reconciliation</p>
      <p className="text-page font-semibold">20 Page: Inbox</p>
      <p className="text-kpi font-semibold tabular-nums">₺1.234.567</p>
      <p className="font-mono text-form">FŞ-2026-0142 · ĞŞİı</p>
    </div>
  ),
};
