import { Sidebar, type SidebarSection } from '@agotasoft/ui';
import { FileText, LayoutDashboard, Users } from 'lucide-react';

const SECTIONS: SidebarSection[] = [
  {
    items: [
      { id: 'home', label: 'Pano', href: '/', icon: <LayoutDashboard /> },
      {
        id: 'sales',
        label: 'Satış',
        icon: <FileText />,
        items: [
          { id: 'invoices', label: 'Faturalar', href: '/satis/faturalar', badge: 3 },
          { id: 'quotes', label: 'Teklifler', href: '/satis/teklifler' },
        ],
      },
      { id: 'parties', label: 'Cariler', href: '/cariler', icon: <Users /> },
    ],
  },
];

// With a router: renderLink={(p) => <RouterLink to={p.href} className={p.className} aria-current={p['aria-current']}>{p.children}</RouterLink>}
export function Example({ activeId }: { activeId: string }) {
  return <Sidebar sections={SECTIONS} activeId={activeId} />;
}
