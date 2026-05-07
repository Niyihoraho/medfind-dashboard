'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { C } from '@/lib/theme';
import { ChevronIcon, UserIcon } from './GuavaIcons';
import { useAuthStore } from '@/store/auth.store';
import { LogOut, Map, ShieldPlus, ShieldCheck, Users, Building2, LayoutDashboard, Network } from 'lucide-react';

const ADMIN_NAV = [
  { id: "/super-admin",           label: "Overview",   icon: LayoutDashboard },
  { id: "/super-admin/organizations", label: "Organizations", icon: Network },
  { id: "/super-admin/facilities", label: "Facilities", icon: Building2 },
  { id: "/super-admin/users",      label: "Users",      icon: Users },
  { id: "/super-admin/services",   label: "Services",   icon: ShieldPlus },
  { id: "/super-admin/insurances", label: "Insurances", icon: ShieldCheck },
  { id: "/super-admin/locations",  label: "Locations",  icon: Map },
];

export function GuavaSidebar({ active, collapsed, onToggle }: any) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  return (
    <aside style={{
      width: collapsed ? 60 : 220,
      minHeight: "100vh",
      background: C.deep,
      display: "flex",
      flexDirection: "column",
      transition: "width 0.25s ease",
      overflow: "hidden",
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: collapsed ? "20px 18px" : "20px 20px",
        borderBottom: `1px solid rgba(176,206,136,0.15)`,
      }}>
        <svg width="28" height="28" viewBox="0 0 28 28">
          <circle cx="14" cy="14" r="13" fill={C.primary}/>
          <path d="M14 8v6l4 3" stroke={C.accent} strokeWidth="2" strokeLinecap="round"/>
          <circle cx="14" cy="14" r="2" fill={C.accent}/>
        </svg>
        {!collapsed && (
          <span style={{ color: C.accent, fontWeight: 600, fontSize: 17, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>
            MEDFIND Admin
          </span>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 8px" }}>
        {ADMIN_NAV.map(item => {
          const Icon = item.icon;
          const isActive = item.id === '/super-admin' 
            ? pathname === item.id 
            : pathname === item.id || pathname.startsWith(item.id + '/');
          return (
            <Link key={item.id} href={item.id} style={{
              display: "flex", alignItems: "center", gap: 10,
              width: "100%", padding: collapsed ? "10px 14px" : "10px 14px",
              borderRadius: 8, border: "none", cursor: "pointer",
              background: isActive ? `rgba(176,206,136,0.18)` : "transparent",
              color: isActive ? C.accent : "rgba(176,206,136,0.55)",
              fontSize: 14, fontWeight: isActive ? 500 : 400,
              marginBottom: 2, transition: "all 0.15s", textAlign: "left",
              justifyContent: collapsed ? "center" : "flex-start",
              whiteSpace: "nowrap",
              textDecoration: "none"
            }}>
              <span style={{ flexShrink: 0, display: "flex" }}>
                <Icon size={16} color={isActive ? C.accent : "rgba(176,206,136,0.55)"} />
              </span>
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      {/* Toggle */}
      <button onClick={onToggle} style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        margin: "12px 8px", padding: "8px",
        borderRadius: 8, border: `1px solid rgba(176,206,136,0.2)`,
        background: "transparent", cursor: "pointer",
        color: "rgba(176,206,136,0.5)",
      }}>
        <ChevronIcon size={14} color="rgba(176,206,136,0.5)" dir={collapsed ? "right" : "left"} />
      </button>

      {/* User */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: collapsed ? "16px 14px" : "16px 16px",
        borderTop: `1px solid rgba(176,206,136,0.15)`,
      }}>
        <div 
          onClick={logout}
          style={{
          width: 30, height: 30,
          borderRadius: "50%", background: C.primary,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0, cursor: 'pointer'
        }}>
          <LogOut size={14} color={C.accentLight} />
        </div>
        {!collapsed && user && (
          <div>
            <div style={{ color: C.accentLight, fontSize: 13, fontWeight: 500 }}>{user.fullName}</div>
            <div style={{ color: "rgba(176,206,136,0.45)", fontSize: 11, textTransform: 'capitalize' }}>{user.role.replace('_', ' ')}</div>
          </div>
        )}
      </div>
    </aside>
  );
}
