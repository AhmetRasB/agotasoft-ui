import { Button } from '@agotasoft/ui';

export function App() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-page font-semibold">AgotaSoft app</h1>
      <p className="mt-2 text-muted-foreground">Vite, React 19, Tailwind 4 and @agotasoft/ui are ready.</p>
      <div className="mt-6 flex gap-2">
        <Button>Approve</Button>
        <Button variant="secondary">Save</Button>
      </div>
    </main>
  );
}
