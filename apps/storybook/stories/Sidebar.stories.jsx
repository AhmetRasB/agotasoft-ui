import { BookOpen, Factory, Home, Inbox, Landmark, Receipt, Settings, ShoppingCart, Users } from 'lucide-react';
import { Avatar, Menu, Sidebar } from '@agotasoft/ui';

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

export const LockedModules = {
  render: () => (
    <div className="h-[32rem]">
      <Sidebar
        sections={[
          ...sections,
          {
            title: 'Modules',
            items: [
              { id: 'ecommerce', label: 'E-commerce', href: '#ecommerce', icon: <ShoppingCart /> },
              { id: 'production', label: 'Production', href: '#production', icon: <Factory />, locked: true, lockedReason: 'Not in your plan' },
              { id: 'hr', label: 'HR', href: '#hr', icon: <Users />, locked: true, lockedReason: 'Not in your plan' },
            ],
          },
        ]}
        activeId="bank"
        header={<span className="text-section font-semibold">AgotaSoft</span>}
      />
    </div>
  ),
};

/** Stitch shell: company switcher in the header, user menu in the footer (pick compact density in the toolbar for the Stitch spacing). */
export const Shell = {
  render: () => (
    <div className="h-[36rem]">
      <Sidebar
        sections={sections}
        activeId="invoices"
        header={
          <div className="flex flex-col gap-2">
            <span className="text-section font-semibold">AgotaSoft</span>
            <Menu
              variant="block"
              label="Şirket: Agota Tekstil A.Ş."
              trigger={<><Avatar name="Agota Tekstil A.Ş." aria-hidden /><span className="truncate font-medium">Agota Tekstil A.Ş.</span></>}
              items={[{ id: 'agota', label: 'Agota Tekstil A.Ş.', checked: true }, { id: 'bursa', label: 'Bursa Dokuma Ltd. Şti.', checked: false }]}
            />
          </div>
        }
        footer={
          <Menu
            variant="ghost"
            side="top"
            label="Kullanıcı menüsü"
            trigger={<><Avatar name="Ahmet R." aria-hidden /><span className="truncate">Ahmet R.</span></>}
            items={[{ id: 'profile', label: 'Profil' }, { separator: true }, { id: 'logout', label: 'Çıkış yap', danger: true }]}
          />
        }
      />
    </div>
  ),
};
