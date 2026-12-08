'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Home,
  Package,
  UserPlus,
  Network,
  Wallet,
  ArrowUpRight,
  Settings,
  LogOut,
  Bell,
  ChevronDown,
  Sprout,
  User,
  Store,
  CheckCheck,
  ShoppingBag,
} from 'lucide-react';
import {
  AgriNexxaLogo,
  Dropdown,
  LeafWatermark,
  RollingHillsIllustration,
} from '@/components/ui';
import { getNotifications, markAllNotificationsRead } from '@/lib/fakeApi';
import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const TOP_NAV = [
  { href: '/agent/dashboard', label: 'Dashboard', icon: Home },
  { href: '/products', label: 'Products', icon: ShoppingBag },
  { href: '/agent/network', label: 'My Network', icon: Network },
  { href: '/agent/earnings', label: 'Earnings', icon: Wallet },
  { href: '/agent/withdrawals', label: 'Withdrawals', icon: ArrowUpRight },
];

const SIDEBAR_ITEMS = [
  { href: '/agent/dashboard', label: 'Dashboard', icon: Home },
  { href: '/products', label: 'Products', icon: Package },
  { href: '/agent/invite', label: 'Invite Agents', icon: UserPlus },
  { href: '/agent/network', label: 'My Network', icon: Network },
  { href: '/agent/earnings', label: 'Earnings', icon: Wallet },
  { href: '/agent/withdrawals', label: 'Withdrawals', icon: ArrowUpRight },
  { href: '/agent/settings', label: 'Settings', icon: Settings },
];

const MOBILE_TABS = [
  { href: '/agent/dashboard', label: 'Dashboard', icon: Home },
  { href: '/agent/network', label: 'Network', icon: Network },
  { href: '/agent/earnings', label: 'Earnings', icon: Wallet },
  { href: '/agent/withdrawals', label: 'Withdraw', icon: ArrowUpRight },
  { href: '/agent/profile', label: 'Profile', icon: User },
];

export function AgentShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const setRole = useAppStore((s) => s.setRole);
  const [notifOpen, setNotifOpen] = useState(false);

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: getNotifications,
  });

  const markReadMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: (updated) => {
      queryClient.setQueryData(['notifications'], updated);
      toast.success('All notifications marked as read');
    },
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleLogout = () => {
    setRole('visitor');
    toast.info('Logged out of Agent Portal');
    router.push('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      {/* Top Navbar (matches Image 1 / Image 2) */}
      <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-border px-4 lg:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/agent/dashboard" className="shrink-0">
            <AgriNexxaLogo />
          </Link>

          {/* Center-left pill nav on desktop */}
          <nav
            className="hidden xl:flex items-center gap-1"
            aria-label="Agent primary navigation"
          >
            {TOP_NAV.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/products' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary-50 text-primary-800 font-semibold'
                      : 'text-ink-600 hover:bg-primary-50/60 hover:text-primary-800'
                  )}
                >
                  <Icon
                    className={cn(
                      'w-4 h-4',
                      isActive ? 'text-primary-700' : 'text-ink-400'
                    )}
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Notification Bell + Avatar D */}
        <div className="flex items-center gap-2.5">
          {/* Notification popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Notifications"
              className="relative w-10 h-10 rounded-full flex items-center justify-center text-ink-600 hover:bg-primary-50 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-danger ring-2 ring-white" />
              )}
            </button>

            {notifOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setNotifOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-border shadow-soft-lg z-40 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                    <span className="text-sm font-bold text-ink-900">
                      Notifications ({unreadCount} new)
                    </span>
                    <button
                      type="button"
                      onClick={() => markReadMutation.mutate()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:text-primary-800"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  </div>
                  <div className="divide-y divide-border/70 max-h-80 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={cn(
                          'px-4 py-3 text-sm transition-colors',
                          !n.read ? 'bg-primary-50/45' : 'bg-white'
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-ink-900 text-xs sm:text-sm">
                            {n.title}
                          </p>
                          {!n.read && (
                            <span className="w-2 h-2 rounded-full bg-primary-600 mt-1.5 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-ink-600 mt-0.5 leading-relaxed">
                          {n.body}
                        </p>
                        <p className="text-[11px] text-ink-400 mt-1">{n.time}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Avatar Dropdown */}
          <Dropdown
            trigger={
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2 hover:bg-primary-50 transition-colors"
              >
                <span className="w-9 h-9 rounded-full bg-gray-200/90 text-ink-900 font-bold text-sm flex items-center justify-center">
                  D
                </span>
                <ChevronDown className="w-4 h-4 text-ink-600" />
              </button>
            }
          >
            {(close) => (
              <div className="w-52">
                <div className="px-3.5 py-2.5 border-b border-border">
                  <p className="text-sm font-bold text-ink-900">Divya Davane</p>
                  <p className="text-xs text-primary-700 font-semibold">
                    Code: DIVYA1023
                  </p>
                </div>
                <div className="py-1">
                  <Link
                    href="/agent/profile"
                    onClick={close}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink-600 hover:bg-primary-50 hover:text-primary-800"
                  >
                    <User className="w-4 h-4" /> My Profile
                  </Link>
                  <Link
                    href="/agent/invite"
                    onClick={close}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink-600 hover:bg-primary-50 hover:text-primary-800"
                  >
                    <UserPlus className="w-4 h-4" /> Invite Agents
                  </Link>
                  <Link
                    href="/agent/settings"
                    onClick={close}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink-600 hover:bg-primary-50 hover:text-primary-800"
                  >
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  <Link
                    href="/"
                    onClick={close}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink-600 hover:bg-primary-50 hover:text-primary-800"
                  >
                    <Store className="w-4 h-4" /> Visit Storefront
                  </Link>
                  <div className="my-1 border-t border-border" />
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-danger hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              </div>
            )}
          </Dropdown>
        </div>
      </header>

      {/* Body: Left Sidebar (md+) + Main Canvas */}
      <div className="flex-1 flex min-h-0">
        <aside className="hidden md:flex md:w-[76px] lg:w-[236px] shrink-0 bg-white border-r border-border flex-col justify-between p-3 lg:p-4">
          <nav className="space-y-1.5" aria-label="Agent sidebar">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/products' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={cn(
                    'relative flex items-center justify-center lg:justify-start gap-3 px-3 lg:px-4 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-ink-600 hover:bg-primary-50 hover:text-primary-800'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="agentSidebarActive"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-primary-700 shadow-sm"
                    />
                  )}
                  <Icon
                    className={cn(
                      'w-[18px] h-[18px] relative z-10 shrink-0',
                      isActive ? 'text-white' : 'text-ink-600'
                    )}
                  />
                  <span className="relative z-10 hidden lg:inline truncate">
                    {item.label}
                  </span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="w-full flex items-center justify-center lg:justify-start gap-3 px-3 lg:px-4 py-2.5 rounded-xl text-sm font-medium text-ink-600 hover:bg-red-50 hover:text-danger transition-colors"
            >
              <LogOut className="w-[18px] h-[18px] shrink-0" />
              <span className="hidden lg:inline">Logout</span>
            </button>
          </nav>

          {/* Bottom Promo Card (hidden on icon-only tablet mode) */}
          <div className="hidden lg:block mt-6 rounded-2xl promo-hills-bg border border-primary-200/70 overflow-hidden pt-5 text-center">
            <div className="w-10 h-10 rounded-full bg-white/80 text-primary-700 flex items-center justify-center mx-auto mb-2 shadow-sm">
              <Sprout className="w-5 h-5" />
            </div>
            <p className="text-[15px] font-extrabold text-primary-900 leading-tight px-3">
              Grow Together
              <br />
              Earn More!
            </p>
            <Link
              href="/agent/invite"
              className="inline-block mt-2 text-xs font-semibold text-primary-700 hover:underline"
            >
              Share Invite →
            </Link>
            <RollingHillsIllustration className="mt-2" />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 relative pb-mobile-nav md:pb-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative z-10">
            {children}
          </div>
          <LeafWatermark className="fixed bottom-0 right-0 w-64 h-56 pointer-events-none opacity-65 z-0" />
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (Safe Area + layoutId sliding indicator) */}
      <nav
        aria-label="Mobile Agent Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-border pb-safe shadow-[0_-4px_20px_rgba(17,24,39,0.06)]"
      >
        <div className="grid grid-cols-5 h-16 px-1">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] min-w-[44px] rounded-xl text-[11px] transition-colors active:scale-95',
                  active ? 'text-primary-700 font-bold' : 'text-ink-400 font-medium'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="agentBottomTabIndicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute top-1 w-10 h-1 rounded-full bg-primary-700"
                  />
                )}
                <Icon className="w-5 h-5" />
                <span className="leading-none mt-0.5">{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
