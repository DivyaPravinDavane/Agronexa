'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingBag,
  Percent,
  Wallet,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  Bell,
  Store,
  ChevronDown,
} from 'lucide-react';
import { AgriNexxaLogo, Drawer, Dropdown, LeafWatermark } from '@/components/ui';
import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const ADMIN_NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/agents', label: 'Agents', icon: Users },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/commissions', label: 'Commissions', icon: Percent },
  { href: '/admin/withdrawals', label: 'Withdrawals', icon: Wallet },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const setRole = useAppStore((s) => s.setRole);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    setRole('visitor');
    toast.info('Signed out of Admin Panel');
    router.push('/');
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="space-y-1 flex-1" aria-label="Admin sidebar">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href ||
          (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
              active
                ? 'bg-primary-700 text-white font-semibold shadow-sm'
                : 'text-primary-100/85 hover:bg-white/10 hover:text-white'
            )}
          >
            <Icon className="w-[18px] h-[18px] shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        onClick={() => {
          onNavigate?.();
          handleLogout();
        }}
        className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-primary-200 hover:bg-red-500/20 hover:text-white transition-colors mt-4"
      >
        <LogOut className="w-[18px] h-[18px] shrink-0" />
        <span>Logout</span>
      </button>
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-canvas">
      {/* Dark Green Full-Height Sidebar (Desktop) */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-primary-900 text-white flex-col p-4 relative overflow-hidden">
        <Link href="/admin/dashboard" className="px-2 py-2 mb-6 relative z-10">
          <AgriNexxaLogo variant="dark" />
          <span className="inline-block mt-2 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/15 text-primary-200">
            Admin Console
          </span>
        </Link>
        <div className="relative z-10 flex-1 flex flex-col">
          {renderNavLinks()}
        </div>
        <LeafWatermark dark className="absolute -bottom-8 -right-8 w-48 h-48" />
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-border px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 -ml-2 rounded-xl text-ink-600 hover:bg-primary-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <AgriNexxaLogo />
            </div>
            <div className="hidden lg:flex items-center gap-2 text-sm text-ink-600">
              <span className="font-semibold text-ink-900">Agronexa Operations</span>
              <span className="text-ink-400">•</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary-50 text-primary-800 font-semibold">
                Live Ledger Sync
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-primary-700 hover:text-primary-800 px-3 py-1.5 rounded-xl bg-primary-50"
            >
              <Store className="w-3.5 h-3.5" /> Storefront
            </Link>
            <Link
              href="/admin/withdrawals"
              aria-label="Pending withdrawal alerts"
              className="relative p-2 rounded-xl text-ink-600 hover:bg-primary-50"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-orange" />
            </Link>
            <Dropdown
              trigger={
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-primary-50 text-sm font-semibold text-ink-900"
                >
                  <span className="w-7 h-7 rounded-full bg-primary-900 text-white text-xs font-bold flex items-center justify-center">
                    A
                  </span>
                  <span className="hidden sm:inline">Admin</span>
                  <ChevronDown className="w-4 h-4 text-ink-400" />
                </button>
              }
            >
              {(close) => (
                <div className="w-48 py-1">
                  <Link
                    href="/admin/settings"
                    onClick={close}
                    className="block px-3.5 py-2 text-sm text-ink-600 hover:bg-primary-50"
                  >
                    Roles & Audit Log
                  </Link>
                  <Link
                    href="/agent/dashboard"
                    onClick={close}
                    className="block px-3.5 py-2 text-sm text-ink-600 hover:bg-primary-50"
                  >
                    Preview Agent View
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      handleLogout();
                    }}
                    className="w-full text-left px-3.5 py-2 text-sm text-danger hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </Dropdown>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto relative">
          {children}
          <LeafWatermark className="fixed bottom-0 right-0 w-60 h-52 pointer-events-none opacity-60 -z-0" />
        </main>
      </div>

      {/* Mobile Drawer */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        side="left"
        title={<AgriNexxaLogo variant="dark" />}
        className="!bg-primary-900 text-white [&>div:first-child]:border-white/10 [&_button]:text-primary-200"
      >
        {renderNavLinks(() => setMobileOpen(false))}
      </Drawer>
    </div>
  );
}
