import { useState } from 'react';
import { Home, Inbox, Menu, Plus, Receipt, Search, User } from 'lucide-react';
import { MobileTabBar } from '@agotasoft/ui';

export default { title: 'Core/MobileTabBar', component: MobileTabBar };

const items = [
  { id: 'home', label: 'Home', href: '#home', icon: <Home /> },
  { id: 'inbox', label: 'Inbox', href: '#inbox', icon: <Inbox />, badge: 14 },
  { id: 'new', label: 'New', href: '#new', icon: <Plus /> },
  { id: 'invoices', label: 'Invoices', href: '#invoices', icon: <Receipt /> },
  { id: 'me', label: 'Me', href: '#me', icon: <User /> },
];

export const Default = { render: () => <MobileTabBar className="max-w-sm" items={items} activeId="inbox" /> };

export const WithActionTabs = {
  render: () => {
    const [last, setLast] = useState('');
    return (
      <div className="max-w-sm">
        <MobileTabBar
          activeId="home"
          items={[
            { id: 'home', label: 'Home', href: '#home', icon: <Home /> },
            { id: 'inbox', label: 'Inbox', href: '#inbox', icon: <Inbox />, badge: 3 },
            { id: 'search', label: 'Search', icon: <Search />, onSelect: () => setLast('search') },
            { id: 'more', label: 'More', icon: <Menu />, onSelect: () => setLast('more') },
          ]}
        />
        <p data-testid="last-action" className="mt-2 text-body text-muted-foreground">{last}</p>
      </div>
    );
  },
};
