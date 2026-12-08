import { Description, Primary, Controls, Stories, Subtitle, Title, useOf } from '@storybook/addon-docs/blocks';
import { StatusChip } from '@agotasoft/ui';
import catalog from '@agotasoft/ui/components.json';

// Docs page for every component (ADR-0004): status and guidance from the catalog (packages/ui/guidelines), then the stories.
const entries = [...catalog.components, ...catalog.utilities];
const STATUS_TONE = { alpha: 'warning', beta: 'info', stable: 'success' };

function List({ title, items }) {
  if (!items?.length) return null;
  return (
    <div>
      <h3 className="mb-1 text-section font-semibold">{title}</h3>
      <ul className="list-disc space-y-1 pl-5 text-body">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function Guidelines() {
  const meta = useOf('meta');
  const name = meta.csfFile.meta.title.split('/').pop();
  const entry = entries.find((e) => e.name.toLowerCase() === name.toLowerCase());
  if (!entry) return null;
  return (
    <section aria-label="Guidelines" className="sb-unstyled my-6 flex flex-col gap-5 font-sans text-foreground">
      <div className="flex flex-wrap items-center gap-2 text-body">
        <StatusChip status={STATUS_TONE[entry.status]}>{entry.status}</StatusChip>
        <span className="text-muted-foreground">{entry.category}</span>
        <code className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-label">{entry.import}</code>
      </div>
      <p className="text-form">{entry.summary}</p>
      <div className="grid gap-5 md:grid-cols-2">
        <List title="When to use" items={entry.whenToUse} />
        <List title="When not to use" items={entry.whenNotToUse} />
        <List title="Do" items={entry.do} />
        <List title="Don't" items={entry.dont} />
      </div>
      <List title="Accessibility" items={entry.accessibility} />
      {entry.related?.length ? <p className="text-body text-muted-foreground">Related: {entry.related.join(', ')}</p> : null}
    </section>
  );
}

export function DocsPage() {
  return (
    <>
      <Title />
      <Subtitle />
      <Description />
      <Guidelines />
      <Primary />
      <Controls />
      <Stories />
    </>
  );
}
