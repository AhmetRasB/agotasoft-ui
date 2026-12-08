import { Home, Inbox, Plus, Receipt, User } from 'lucide-react';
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
