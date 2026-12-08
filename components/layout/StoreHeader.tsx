'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  Package,
  LayoutDashboard,
  User,
  LogOut,
  Sprout,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import {
  AgriNexxaLogo,
  Avatar,
  Button,
  Drawer,
  Dropdown,
} from '@/components/ui';
import { useCartStore } from '@/stores/useCartStore';
import { useAppStore } from '@/stores/useAppStore';
import { useQuery } from '@tanstack/react-query';
import { getProducts } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Products' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function StoreHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const items = useCartStore((s) => s.items);
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const role = useAppStore((s) => s.role);
  const setRole = useAppStore((s) => s.setRole);
  const setBecomeAgentModalOpen = useAppStore((s) => s.setBecomeAgentModalOpen);
  const cartBadgePulse = useAppStore((s) => s.cartBadgePulse);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const { data: catalogProducts = [] } = useQuery({
    queryKey: ['header-products'],
    queryFn: () => getProducts(),
    staleTime: 60_000,
  });

  const suggestions = searchQuery.trim()
    ? catalogProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.categoryName.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchFocused(false);
    setMobileSearchOpen(false);
    router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-30 transition-all duration-200 border-b',
          scrolled
            ? 'bg-white/90 backdrop-blur-md shadow-soft border-border'
            : 'bg-white border-border/70'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Mobile menu + Logo */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 -ml-2 rounded-xl text-ink-600 hover:bg-primary-50 hover:text-primary-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/" className="shrink-0">
              <AgriNexxaLogo />
            </Link>
          </div>

          {/* Center Nav Links */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'px-3.5 py-2 rounded-xl text-sm font-medium transition-colors',
                    active
                      ? 'text-primary-800 bg-primary-50 font-semibold'
                      : 'text-ink-600 hover:text-primary-800 hover:bg-primary-50/60'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search + Cart + Auth/User */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Desktop Search */}
            <div ref={searchRef} className="relative hidden lg:block">
              <form onSubmit={handleSearchSubmit}>
                <Search className="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for products..."
                  className={cn(
                    'h-10 rounded-full border border-border bg-canvas pl-10 pr-4 text-sm text-ink-900 placeholder:text-ink-400 transition-all duration-200 focus:bg-white focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20',
                    searchFocused ? 'w-72' : 'w-56'
                  )}
                />
              </form>
              <AnimatePresence>
                {searchFocused && searchQuery.trim().length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-border shadow-soft-lg overflow-hidden z-40"
                  >
                    {suggestions.length > 0 ? (
                      <div className="divide-y divide-border/70">
                        {suggestions.map((p) => (
                          <Link
                            key={p.id}
                            href={`/products/${p.slug}`}
                            onClick={() => {
                              setSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className="flex items-center gap-3 p-3 hover:bg-primary-50/70 transition-colors"
                          >
                            <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-canvas border border-border shrink-0">
                              <Image
                                src={p.images[0]}
                                alt={p.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-ink-900 truncate">
                                {p.name}
                              </p>
                              <p className="text-xs text-ink-400">
                                {p.categoryName}
                              </p>
                            </div>
                            <span className="text-sm font-bold text-primary-800">
                              {formatINR(p.price)}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 text-center text-xs text-ink-400">
                        No products matching &ldquo;{searchQuery}&rdquo;
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile/Tablet Search Icon */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((o) => !o)}
              aria-label="Toggle product search"
              className="lg:hidden p-2 rounded-xl text-ink-600 hover:bg-primary-50 hover:text-primary-800"
            >
              {mobileSearchOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Search className="w-5 h-5" />
              )}
            </button>

            {/* Cart Button */}
            <Link
              href="/cart"
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative p-2 rounded-xl text-ink-600 hover:bg-primary-50 hover:text-primary-800 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <motion.span
                  key={`${cartCount}-${cartBadgePulse}`}
                  initial={{ scale: 1.45 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className="absolute -top-0.5 -right-0.5 min-w-[19px] h-[19px] px-1 rounded-full bg-primary-700 text-white text-[10px] font-bold flex items-center justify-center shadow-sm"
                >
                  {cartCount}
                </motion.span>
              )}
            </Link>

            {/* Auth / Avatar Dropdown */}
            {role === 'visitor' ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm">
                    Sign Up
                  </Button>
                </Link>
              </div>
            ) : (
              <Dropdown
                trigger={
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full p-1 pr-2 hover:bg-primary-50 transition-colors"
                  >
                    <Avatar name="Divya Davane" size="sm" />
                    <ChevronDown className="w-3.5 h-3.5 text-ink-400 hidden sm:block" />
                  </button>
                }
              >
                {(close) => (
                  <div className="w-56">
                    <div className="px-3.5 py-2.5 border-b border-border">
                      <p className="text-sm font-bold text-ink-900">
                        Divya Davane
                      </p>
                      <p className="text-xs text-ink-400 capitalize">
                        {role} Account
                      </p>
                    </div>
                    <div className="py-1">
                      <Link
                        href="/orders"
                        onClick={close}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink-600 hover:bg-primary-50 hover:text-primary-800"
                      >
                        <Package className="w-4 h-4" /> My Orders
                      </Link>
                      {role === 'agent' || role === 'admin' ? (
                        <Link
                          href="/agent/dashboard"
                          onClick={close}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-primary-700 font-semibold hover:bg-primary-50"
                        >
                          <LayoutDashboard className="w-4 h-4" /> Agent Dashboard
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            close();
                            setBecomeAgentModalOpen(true);
                          }}
                          className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-primary-700 font-semibold hover:bg-primary-50"
                        >
                          <Sprout className="w-4 h-4" /> Become an Agent
                        </button>
                      )}
                      {role === 'admin' && (
                        <Link
                          href="/admin/dashboard"
                          onClick={close}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink-600 hover:bg-primary-50 hover:text-primary-800"
                        >
                          <ShieldCheck className="w-4 h-4" /> Admin Panel
                        </Link>
                      )}
                      <Link
                        href="/agent/profile"
                        onClick={close}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink-600 hover:bg-primary-50 hover:text-primary-800"
                      >
                        <User className="w-4 h-4" /> Profile
                      </Link>
                      <div className="my-1 border-t border-border" />
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          setRole('visitor');
                          toast.info('Signed out (switched to Visitor view)');
                        }}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-danger hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4" /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </Dropdown>
            )}
          </div>
        </div>

        {/* Mobile collapsible search bar */}
        <AnimatePresence>
          {mobileSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-border bg-white px-4 py-3"
            >
              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search seeds, fertilizers, tools..."
                  className="flex-1 h-10 rounded-xl border border-border bg-canvas px-3.5 text-sm focus:bg-white focus:border-primary-500 focus:outline-none"
                />
                <Button type="submit" size="sm">
                  Search
                </Button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        side="left"
        title={<AgriNexxaLogo />}
      >
        <div className="flex flex-col gap-1.5">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                'px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors',
                pathname === link.href
                  ? 'bg-primary-700 text-white'
                  : 'text-ink-900 hover:bg-primary-50'
              )}
            >
              {link.label}
            </Link>
          ))}
          <div className="my-2 border-t border-border" />
          <Link
            href="/orders"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-ink-600 hover:bg-primary-50 flex items-center gap-2.5"
          >
            <Package className="w-4 h-4" /> My Orders
          </Link>
          <Link
            href="/agent/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-primary-700 bg-primary-50 flex items-center gap-2.5"
          >
            <LayoutDashboard className="w-4 h-4" /> Agent Dashboard
          </Link>
          <Link
            href="/join?ref=DIVYA1023"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-ink-600 hover:bg-primary-50 flex items-center gap-2.5"
          >
            <Sprout className="w-4 h-4" /> Join Agent Program
          </Link>
          {role === 'visitor' && (
            <div className="grid grid-cols-2 gap-2 pt-3">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" fullWidth size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button fullWidth size="sm">
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
        </div>
      </Drawer>
    </>
  );
}
