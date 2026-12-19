import { useEffect, useState } from 'react';
import { FilePlus, Landmark, Receipt, Settings, Users } from 'lucide-react';
import { Button, CommandPalette } from '@agotasoft/ui';

export default { title: 'Core/CommandPalette', component: CommandPalette, tags: ['fullpage'], parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '560px' } } } };

const commands = [
  { id: 'new-invoice', group: 'Actions', label: 'Yeni satış faturası', keywords: ['invoice', 'new'], icon: <FilePlus />, shortcut: '⌘N', onSelect: () => {} },
  { id: 'reconcile', group: 'Actions', label: 'Banka mutabakatı', keywords: ['bank', 'reconcile'], icon: <Landmark />, onSelect: () => {} },
  { id: 'invoices', group: 'Pages', label: 'Faturalar', keywords: ['invoices'], icon: <Receipt />, onSelect: () => {} },
  { id: 'customers', group: 'Pages', label: 'Cariler', keywords: ['customers'], icon: <Users />, onSelect: () => {} },
  { id: 'settings', group: 'Pages', label: 'Ayarlar', keywords: ['settings'], icon: <Settings />, shortcut: '⌘,', onSelect: () => {} },
];

export const Open = {
  render: () => {
    const [open, setOpen] = useState(true);
    const [last, setLast] = useState('');
    const cmds = commands.map((c) => ({ ...c, onSelect: () => setLast(c.label) }));
    return (
      <div className="min-h-screen p-4">
        <Button variant="secondary" onClick={() => setOpen(true)}>Open (⌘K)</Button>
        <p data-testid="last-command" className="mt-2 text-body text-muted-foreground">{last}</p>
        <CommandPalette open={open} onOpenChange={setOpen} commands={cmds} />
      </div>
    );
  },
};

const customers = ['Bursa Dokuma A.Ş.', 'Akdeniz Gıda A.Ş.', 'Marmara İplik San. Tic. Ltd.', 'İzmir Örme Tekstil Ltd.'];

/** The host searches (here a fake 400 ms request): controlled `query`, `manualFilter`, `loading`. */
export const ServerSearch = {
  render: () => {
    const [open, setOpen] = useState(true);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState(commands);
    const [loading, setLoading] = useState(false);
    useEffect(() => {
      if (!query) { setResults(commands); setLoading(false); return; }
      setLoading(true);
      const t = setTimeout(() => {
        const q = query.toLocaleLowerCase('tr');
        setResults(customers.filter((c) => c.toLocaleLowerCase('tr').includes(q)).map((c) => ({ id: c, group: 'Cariler', label: c, icon: <Users />, onSelect: () => {} })));
        setLoading(false);
      }, 400);
      return () => clearTimeout(t);
    }, [query]);
    return (
      <div className="min-h-screen p-4">
        <Button variant="secondary" onClick={() => setOpen(true)}>Open (⌘K)</Button>
        <CommandPalette open={open} onOpenChange={setOpen} commands={loading ? [] : results} query={query} onQueryChange={setQuery} manualFilter loading={loading} />
      </div>
    );
  },
};
