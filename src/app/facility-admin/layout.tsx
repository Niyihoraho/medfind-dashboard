'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { RoleGuard } from '@/components/dashboard/RoleGuard';

export default function FacilityAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <RoleGuard allowedRoles={['facility_admin']}>
      <div className="flex min-h-screen bg-[var(--med-surface)]">
        {/* SIDEBAR */}
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((c) => !c)}
        />

        {/* MAIN AREA */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header */}
          <header className="bg-white border-b border-[var(--med-primary)]/10 px-8 h-14 flex items-center justify-between shrink-0 shadow-sm">
            <h1 className="text-lg font-semibold text-[var(--med-deep)]">Facility Management</h1>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 font-medium">Logged in as Admin</span>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 p-8 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}
