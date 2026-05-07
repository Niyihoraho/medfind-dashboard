'use client';

import { C } from '@/lib/theme';
import { useStats } from '@/lib/hooks/useAdmin';
import { ScoreRing } from '@/components/ScoreRing';
import { 
  Building2, 
  Users, 
  ShieldPlus, 
  CheckCircle2, 
  Plus, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  Network
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardMain() {
  const { data: stats, isLoading } = useStats();

  const cards = [
    { label: 'Total Facilities', value: stats?.facilities || 0, icon: Building2, color: C.primary, link: '/super-admin/facilities' },
    { label: 'Pending Verification', value: stats?.pendingVerification || 0, icon: AlertCircle, color: C.orange, link: '/super-admin/facilities?filter=pending' },
    { label: 'Total Users', value: stats?.users || 0, icon: Users, color: C.accent, link: '/super-admin/users' },
    { label: 'Organizations', value: stats?.organizations || 0, icon: Network, color: C.deep, link: '/super-admin/organizations' },
  ];

  const quickActions = [
    { label: 'Register Organization', icon: Plus, link: '/super-admin/organizations', description: 'Add a new hospital network or company.' },
    { label: 'Add New Facility', icon: Plus, link: '/super-admin/facilities/new', description: 'Onboard a new medical center or clinic.' },
    { label: 'Create Admin User', icon: Plus, link: '/super-admin/users', description: 'Manually register system or facility admins.' },
    { label: 'Manage Services', icon: ShieldPlus, link: '/super-admin/services', description: 'Update the global medical services catalog.' },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="bg-white rounded-xl border border-[rgba(76,118,59,0.15)] p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-6">
          <ScoreRing score={100} size={64} />
          <div>
            <h1 className="text-2xl font-bold text-[var(--med-deep)]">System Overview</h1>
            <p className="text-sm text-muted-foreground mt-1">Real-time management of Rwanda's healthcare network.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link href="/super-admin/facilities">
            <button className="px-4 py-2 text-sm font-medium text-white bg-[var(--med-primary)] rounded-lg hover:bg-[var(--med-primary-dark)] transition-colors flex items-center gap-2">
              <CheckCircle2 size={16} />
              Verify Facilities
            </button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <Link key={i} href={card.link}>
            <div className="bg-white p-5 rounded-xl border border-[rgba(76,118,59,0.15)] hover:border-[var(--med-primary)]/40 transition-all group cursor-pointer shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-lg bg-[${card.color}10] text-[${card.color}]`}>
                  <card.icon size={20} />
                </div>
                <TrendingUp size={14} className="text-green-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-[var(--med-deep)]">
                  {isLoading ? '...' : card.value}
                </p>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{card.label}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-semibold text-[var(--med-deep)] flex items-center gap-2">
            <Plus size={18} className="text-[var(--med-primary)]" />
            Quick Management
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quickActions.map((action, i) => (
              <Link key={i} href={action.link}>
                <div className="bg-white p-4 rounded-xl border border-[rgba(76,118,59,0.15)] hover:bg-[var(--med-surface)] transition-all cursor-pointer group flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-[var(--med-primary)]/10 flex items-center justify-center text-[var(--med-primary)] shrink-0 group-hover:scale-110 transition-transform">
                    <action.icon size={20} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-[var(--med-deep)] flex items-center gap-1">
                      {action.label}
                      <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </h4>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{action.description}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* System Health / Status */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[var(--med-deep)] flex items-center gap-2">
            <CheckCircle2 size={18} className="text-[var(--med-primary)]" />
            Platform Health
          </h3>
          <div className="bg-white rounded-xl border border-[rgba(76,118,59,0.15)] divide-y divide-[rgba(76,118,59,0.05)] shadow-sm">
            {[
              { label: 'API Services', status: 'Healthy' },
              { label: 'Database Connection', status: 'Healthy' },
              { label: 'Auth Provider', status: 'Online' },
              { label: 'Image Storage', status: 'Online' },
            ].map((item, i) => (
              <div key={i} className="px-5 py-3.5 flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">{item.label}</span>
                <span className="flex items-center gap-1.5 text-xs font-bold text-green-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  {item.status}
                </span>
              </div>
            ))}
          </div>
          <div className="bg-[var(--med-deep)] text-white p-5 rounded-xl flex items-center justify-between group cursor-pointer overflow-hidden relative">
            <div className="relative z-10">
              <p className="text-xs text-white/60 font-medium mb-1">Backup Status</p>
              <p className="font-semibold">Last: 2 hours ago</p>
            </div>
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
              <ShieldPlus size={80} />
            </div>
            <ChevronRight size={20} className="text-white/30 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  );
}
