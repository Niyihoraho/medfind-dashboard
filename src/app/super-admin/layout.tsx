'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { RoleGuard } from '@/components/dashboard/RoleGuard';
import { GuavaSidebar } from '@/components/dashboard/GuavaSidebar';
import { C } from '@/lib/theme';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <RoleGuard allowedRoles={['super_admin']}>
      <div style={{
        display: "flex", minHeight: "100vh",
        fontFamily: "'DM Sans', 'Inter', sans-serif",
        background: C.surface,
      }}>
        {/* SIDEBAR */}
        <GuavaSidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((c: boolean) => !c)}
        />

        {/* MAIN AREA */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <header style={{
            background: C.white,
            borderBottom: `1px solid rgba(76,118,59,0.12)`,
            padding: "0 28px",
            height: 52,
            display: "flex", alignItems: "center", justifyContent: "space-between",
            flexShrink: 0,
          }}>
            <nav style={{ display: "flex", gap: 4 }}>
               {["Dashboard", "Organizations", "Facilities", "Users", "Services", "Insurances", "Locations"].map(label => {
                 const href = label === "Dashboard" ? "/super-admin" : `/super-admin/${label.toLowerCase()}`;
                 const isActive = pathname === href;
                 return (
                   <Link key={label} href={href} style={{
                     textDecoration: 'none',
                     display: 'flex', alignItems: 'center',
                     borderBottom: isActive ? `2px solid ${C.primary}` : `2px solid transparent`,
                     padding: "0 14px", height: 52,
                     color: isActive ? C.primary : C.textSub, 
                     fontSize: 13, fontWeight: isActive ? 600 : 500,
                     transition: "all 0.2s"
                   }}>{label}</Link>
                 );
               })}
            </nav>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: C.accent, boxShadow: `0 0 0 3px ${C.accentLight}`,
              }}/>
              <span style={{ fontSize: 12, color: C.muted }}>Live sync</span>
            </div>
          </header>

          {/* Page Content */}
          <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>
            {children}
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}
