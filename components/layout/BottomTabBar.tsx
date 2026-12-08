'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, ShoppingBag, ShoppingCart, Package, User } from 'lucide-react';
import { useCartStore } from '@/stores/useCartStore';
import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';

export function BottomTabBar() {
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const role = useAppStore((s) => s.role);

  const accountHref =
    role === 'visitor'
      ? '/login'
      : role === 'admin'
      ? '/admin/dashboard'
      : '/agent/dashboard';

  const tabs = [
    { href: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' },
    {
      href: '/products',
      label: 'Products',
      icon: ShoppingBag,
      match: (p: string) => p.startsWith('/products'),
    },
    {
      href: '/cart',
      label: 'Cart',
      icon: ShoppingCart,
      badge: cartCount,
      match: (p: string) => p.startsWith('/cart'),
    },
    {
      href: '/orders',
      label: 'Orders',
      icon: Package,
      match: (p: string) => p.startsWith('/orders'),
    },
    {
      href: accountHref,
      label: 'Account',
      icon: User,
      match: (p: string) =>
        p.startsWith('/agent') || p.startsWith('/admin') || p.startsWith('/login'),
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-border pb-safe shadow-[0_-4px_20px_rgba(17,24,39,0.06)]"
    >
      <div className="grid grid-cols-5 h-16 px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.match(pathname);
          return (
            <Link
              key={tab.label}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] min-w-[44px] rounded-xl transition-colors active:scale-95',
                active ? 'text-primary-700 font-bold' : 'text-ink-400 font-medium'
              )}
            >
              {active && (
                <motion.span
                  layoutId="storeBottomTabIndicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute top-1 w-10 h-1 rounded-full bg-primary-700"
                />
              )}
              <span className="relative flex items-center justify-center">
                <Icon className="w-5 h-5" />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary-700 text-white text-[10px] font-extrabold flex items-center justify-center shadow-sm">
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </span>
              <span className="text-[11px] leading-none mt-0.5">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
