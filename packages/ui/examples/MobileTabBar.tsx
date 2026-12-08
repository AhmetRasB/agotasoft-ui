import { MobileTabBar, type TabBarItem } from '@agotasoft/ui';
import { Inbox, LayoutDashboard, Wallet } from 'lucide-react';

const ITEMS: TabBarItem[] = [
  { id: 'home', label: 'Pano', href: '/', icon: <LayoutDashboard /> },
  { id: 'inbox', label: 'Gelen', href: '/gelen', icon: <Inbox />, badge: 4 },
  { id: 'cash', label: 'Kasa', href: '/kasa', icon: <Wallet /> },
];

export function Example({ activeId }: { activeId: string }) {
  return <MobileTabBar items={ITEMS} activeId={activeId} className="md:hidden" />;
}
