import { useState } from 'react';
import { LogOut, MoreHorizontal, Settings, User } from 'lucide-react';
import { Avatar, Menu } from '@agotasoft/ui';

export default { title: 'Navigation/Menu', component: Menu };

export const Default = {
  render: function Render() {
    const [last, setLast] = useState('');
    return (
      <div className="h-64">
        <Menu
          trigger="Diğer işlemler"
          items={[
            { id: 'copy', label: 'Kopyala', onSelect: () => setLast('Kopyala') },
            { id: 'pdf', label: 'PDF indir', onSelect: () => setLast('PDF indir') },
            { id: 'mail', label: 'E-posta ile gönder', disabled: true },
            { id: 'print', label: 'Yazdır', onSelect: () => setLast('Yazdır') },
            { separator: true },
            { id: 'cancel', label: 'İptal et', danger: true, onSelect: () => setLast('İptal et') },
          ]}
        />
        <p data-testid="last" className="mt-2 text-body text-muted-foreground">{last}</p>
      </div>
    );
  },
};

const COMPANIES = [
  { id: 'agota', name: 'Agota Tekstil A.Ş.' },
  { id: 'bursa', name: 'Bursa Dokuma Ltd. Şti.' },
  { id: 'ege', name: 'Ege İplik Sanayi' },
];

export const CompanySwitcher = {
  render: function Render() {
    const [current, setCurrent] = useState('agota');
    const name = COMPANIES.find((c) => c.id === current).name;
    return (
      <div className="h-64 w-56">
        <Menu
          variant="block"
          label={`Şirket: ${name}`}
          trigger={
            <>
              <Avatar name={name} aria-hidden />
              <span className="truncate font-medium">{name}</span>
            </>
          }
          items={COMPANIES.map((c) => ({ id: c.id, label: c.name, checked: c.id === current, onSelect: () => setCurrent(c.id) }))}
        />
      </div>
    );
  },
};

export const UserMenu = {
  render: () => (
    <div className="flex h-64 w-56 items-end">
      <Menu
        variant="ghost"
        side="top"
        label="Kullanıcı menüsü"
        trigger={
          <>
            <Avatar name="Ahmet R." aria-hidden />
            <span className="truncate">Ahmet R.</span>
          </>
        }
        items={[
          { id: 'profile', label: 'Profil', icon: <User /> },
          { id: 'settings', label: 'Ayarlar', icon: <Settings /> },
          { separator: true },
          { id: 'logout', label: 'Çıkış yap', icon: <LogOut />, danger: true },
        ]}
      />
    </div>
  ),
};

export const Overflow = {
  render: () => (
    <div className="flex h-64 w-72 justify-end">
      <Menu
        variant="icon"
        align="end"
        label="Diğer işlemler"
        trigger={<MoreHorizontal aria-hidden />}
        items={[
          { id: 'statement', label: 'Ekstre gönder' },
          { id: 'reconcile', label: 'Mutabakat mektubu' },
          { id: 'import', label: "Excel'den içe aktar" },
        ]}
      />
    </div>
  ),
};

/** Navigation items are real links: middle-click and "open in new tab" work. The story's renderLink stands in for a router link. */
export const WithLinks = {
  render: function Render() {
    const [went, setWent] = useState('');
    return (
      <div className="h-64">
        <Menu
          trigger="Cari işlemleri"
          renderLink={(p) => (
            <a
              {...p}
              href={p.href}
              role={p.role}
              onClick={(e) => {
                e.preventDefault();
                p.onClick();
                setWent(p.href);
              }}
            >
              {p.children}
            </a>
          )}
          items={[
            { id: 'statement', label: 'Ekstre', href: '/cari/12/ekstre' },
            { id: 'invoices', label: 'Faturalar', href: '/cari/12/faturalar' },
            { id: 'archived', label: 'Arşiv', href: '/cari/12/arsiv', disabled: true },
            { separator: true },
            { id: 'reconcile', label: 'Mutabakat gönder' },
          ]}
        />
        <p data-testid="went" className="mt-2 text-body text-muted-foreground">{went}</p>
      </div>
    );
  },
};
