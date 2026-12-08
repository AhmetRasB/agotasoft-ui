import { BookOpen, Home, Inbox, Landmark, Receipt, Settings } from 'lucide-react';
import { Sidebar } from '@agotasoft/ui';

export default { title: 'Core/Sidebar', component: Sidebar, parameters: { layout: 'fullscreen' } };

const sections = [
  {
    items: [
      { id: 'home', label: 'Home', href: '#home', icon: <Home /> },
      { id: 'inbox', label: 'Inbox', href: '#inbox', icon: <Inbox />, badge: 14 },
    ],
  },
  {
    title: 'Accounting',
    items: [
      {
        id: 'sales', label: 'Sales', icon: <Receipt />,
        items: [
          { id: 'invoices', label: 'Invoices', href: '#invoices' },
          { id: 'returns', label: 'Returns', href: '#returns' },
        ],
      },
      { id: 'bank', label: 'Bank', href: '#bank', icon: <Landmark /> },
      { id: 'ledger', label: 'General ledger', href: '#ledger', icon: <BookOpen /> },
    ],
  },
];

export const Default = {
  render: () => (
    <div className="h-[32rem]">
      <Sidebar
        sections={sections}
        activeId="invoices"
        header={<span className="text-section font-semibold">AgotaSoft</span>}
        footer={<a href="#settings" className="flex items-center gap-2 text-body text-muted-foreground [&_svg]:size-4"><Settings strokeWidth={1.5} />Settings</a>}
      />
    </div>
  ),
};
