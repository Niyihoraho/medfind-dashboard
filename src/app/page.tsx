'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

export default function DashboardHome() {
  const { isAuthenticated, isHydrated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isHydrated) return;
    
    if (isAuthenticated) {
      if (user?.role === 'super_admin') {
        router.replace('/super-admin');
      } else if (user?.role === 'facility_admin') {
        router.replace('/facility-admin/my-facility');
      } else {
        router.replace('/login');
      }
    } else {
      router.replace('/login');
    }
  }, [isHydrated, isAuthenticated, user, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--med-surface)]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-[var(--med-primary)] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-500">Redirecting to dashboard...</p>
      </div>
    </div>
  );
}
