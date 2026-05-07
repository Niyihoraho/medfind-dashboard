'use client';

import { useAuthStore } from '@/store/auth.store';
import { LogOut, Map, Settings, Users, Building2, Calendar, LayoutDashboard, ShieldPlus, Network } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const { user, logout } = useAuthStore();
  const pathname = usePathname();

  const getNavItems = () => {
    if (!user) return [];
    
    if (user.role === 'super_admin') {
      return [
        { id: '/super-admin', label: 'Overview', icon: LayoutDashboard },
        { id: '/super-admin/organizations', label: 'Organizations', icon: Network },
        { id: '/super-admin/facilities', label: 'Facilities', icon: Building2 },
        { id: '/super-admin/users', label: 'Users', icon: Users },
        { id: '/super-admin/services', label: 'Services', icon: ShieldPlus },
        { id: '/super-admin/locations', label: 'Locations', icon: Map },
      ];
    }
    
    if (user.role === 'facility_admin') {
      return [
        { id: '/facility-admin/my-facility', label: 'My Facility', icon: Building2 },
        { id: '/facility-admin/services', label: 'Manage Services', icon: ShieldPlus },
        { id: '/facility-admin/appointments', label: 'Appointments', icon: Calendar },
        { id: '/facility-admin/settings', label: 'Settings', icon: Settings },
      ];
    }
    
    return [];
  };

  const navItems = getNavItems();

  return (
    <aside
      className="flex flex-col min-h-screen shrink-0 overflow-hidden transition-[width] duration-250 ease-in-out bg-[var(--med-deep)]"
      style={{ width: collapsed ? 60 : 220 }}
    >
      {/* Logo */}
      <div
        className={`flex items-center gap-[10px] border-b border-[var(--med-accent)]/15 ${
          collapsed ? 'px-[18px] py-[20px]' : 'px-[20px] py-[20px]'
        }`}
      >
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--med-primary)] text-white font-bold text-xs">
          M
        </div>
        {!collapsed && (
          <span className="text-[var(--med-accent)] font-semibold text-[17px] tracking-[0.02em] whitespace-nowrap">
            MEDFIND Admin
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-[12px_8px] space-y-[2px]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.id || pathname.startsWith(item.id + '/');
          return (
            <Link
              key={item.id}
              href={item.id}
              className={`flex items-center gap-[10px] w-full rounded-lg border-none cursor-pointer text-[14px] transition-all duration-150 whitespace-nowrap
                ${collapsed ? 'justify-center px-[14px] py-[10px]' : 'justify-start px-[14px] py-[10px]'}
                ${
                  isActive
                    ? 'bg-[var(--med-accent)]/18 text-[var(--med-accent)] font-medium'
                    : 'bg-transparent text-[var(--med-accent)]/55 hover:text-[var(--med-accent)]/80 hover:bg-[var(--med-accent)]/5 font-normal'
                }
              `}
            >
              <span className="shrink-0 flex">
                <Icon size={16} className={isActive ? 'text-[var(--med-accent)]' : 'text-[rgba(176,206,136,0.55)]'} />
              </span>
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      {/* Toggle */}
      <button
        onClick={onToggle}
        className="flex items-center justify-center m-[12px_8px] p-[8px] rounded-lg border border-[var(--med-accent)]/20 bg-transparent cursor-pointer text-[var(--med-accent)]/50 hover:bg-[var(--med-accent)]/10 transition-colors"
      >
        <span className="shrink-0 flex transition-transform duration-200" style={{ transform: collapsed ? 'rotate(180deg)' : 'none' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </span>
      </button>

      {/* User */}
      <div
        className={`flex items-center gap-[10px] border-t border-[var(--med-accent)]/15 ${
          collapsed ? 'px-[14px] py-[16px]' : 'px-[16px] py-[16px]'
        }`}
      >
        <div className="w-[30px] h-[30px] rounded-full bg-[var(--med-primary)] flex items-center justify-center shrink-0 text-white cursor-pointer" onClick={logout} title="Logout">
          <LogOut size={14} />
        </div>
        {!collapsed && user && (
          <div className="flex flex-col overflow-hidden">
            <div className="text-[var(--med-surface)] text-[13px] font-medium leading-tight truncate">{user.fullName}</div>
            <div className="text-[var(--med-accent)]/45 text-[11px] leading-tight mt-0.5 capitalize">{user.role.replace('_', ' ')}</div>
          </div>
        )}
      </div>
    </aside>
  );
}
