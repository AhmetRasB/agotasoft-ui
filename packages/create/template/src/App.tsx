import { MobileTabBar, Sidebar, ToastProvider, type SidebarSection, type TabBarItem } from '@agotasoft/ui';
import { CalendarCheck, FileText, LayoutDashboard, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ConfirmAction } from './recipes/ConfirmAction';
import { Dashboard } from './recipes/Dashboard';
import { FormWithValidation } from './recipes/FormWithValidation';
import { ListWithDetail } from './recipes/ListWithDetail';

// Starter shell: Sidebar on desktop, MobileTabBar on phones, four recipe pages.
// Keep the pages you need, delete the rest. With a router, pass its link through renderLink instead of the hash links below.
const PAGES = {
  pano: { label: 'Pano', icon: <LayoutDashboard />, page: <Dashboard /> },
  faturalar: { label: 'Faturalar', icon: <FileText />, page: <ListWithDetail /> },
  cari: { label: 'Yeni cari', icon: <UserPlus />, page: <FormWithValidation /> },
  kapanis: { label: 'Ay sonu', icon: <CalendarCheck />, page: <ConfirmAction /> },
} as const;
type PageId = keyof typeof PAGES;

const pageFromHash = (): PageId => {
  const id = window.location.hash.replace('#/', '');
  return id in PAGES ? (id as PageId) : 'pano';
};

export function App() {
  const [page, setPage] = useState<PageId>(pageFromHash);
  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const ids = Object.keys(PAGES) as PageId[];
  const sections: SidebarSection[] = [{ items: ids.map((id) => ({ id, label: PAGES[id].label, href: `#/${id}`, icon: PAGES[id].icon })) }];
  const tabs: TabBarItem[] = ids.map((id) => ({ id, label: PAGES[id].label, href: `#/${id}`, icon: PAGES[id].icon }));

  return (
    <ToastProvider regionClassName="max-md:bottom-[calc(4.5rem+env(safe-area-inset-bottom))]">
    <div className="flex min-h-dvh">
      <Sidebar className="hidden w-60 shrink-0 border-r border-border md:flex" header={<span className="px-3 text-section font-semibold">AgotaSoft</span>} sections={sections} activeId={page} />
      <main className="mx-auto w-full max-w-6xl flex-1 p-4 pb-24 md:p-8">{PAGES[page].page}</main>
      <MobileTabBar className="md:hidden" items={tabs} activeId={page} />
    </div>
    </ToastProvider>
  );
}
