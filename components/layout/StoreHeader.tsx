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
  Clock,
  ArrowRight,
  Home,
  ShoppingBag,
  Info,
  Phone,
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
  { href: '/', label: 'Home', icon: Home },
  { href: '/products', label: 'Products', icon: ShoppingBag },
  { href: '/about', label: 'About', icon: Info },
  { href: '/contact', label: 'Contact', icon: Phone },
];

const RECENT_KEY = 'agronexa-recent-searches';
const DEFAULT_RECENT = ['Organic Fertilizer', 'Hybrid Seeds', 'Bio Product'];

export function StoreHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fullSearchOpen, setFullSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(DEFAULT_RECENT);
  const searchRef = useRef<HTMLDivElement>(null);

  const items = useCartStore((s) => s.items);
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const role = useAppStore((s) => s.role);
  const setRole = useAppStore((s) => s.setRole);
  const setBecomeAgentModalOpen = useAppStore((s) => s.setBecomeAgentModalOpen);
  const cartBadgePulse = useAppStore((s) => s.cartBadgePulse);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      if (saved) setRecentSearches(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    if (!fullSearchOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [fullSearchOpen]);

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
    ? catalogProducts
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.categoryName.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 6)
    : [];

  const saveRecent = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recentSearches.filter((r) => r.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
    setRecentSearches(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    saveRecent(searchQuery);
    setSearchFocused(false);
    setFullSearchOpen(false);
    router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-30 pt-safe transition-all duration-200 border-b',
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-soft border-border'
            : 'bg-white/95 backdrop-blur-sm border-border/70'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-2">
          {/* Left: Logo */}
          <Link
            href="/"
            className="shrink-0 min-h-[44px] inline-flex items-center"
            aria-label="Agronexa Home"
          >
            <AgriNexxaLogo hideWordmarkBelow340 />
          </Link>

          {/* Center Nav Links (md+) */}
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

          {/* Right Controls (44x44px minimum touch targets on mobile) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Desktop inline search */}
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
                        {suggestions.slice(0, 5).map((p) => (
                          <Link
                            key={p.id}
                            href={`/products/${p.slug}`}
                            onClick={() => {
                              saveRecent(p.name);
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
                                sizes="44px"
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

            {/* Mobile/Tablet Full-Screen Search Trigger (44x44px) */}
            <button
              type="button"
              onClick={() => setFullSearchOpen(true)}
              aria-label="Open product search"
              className="lg:hidden w-11 h-11 rounded-xl flex items-center justify-center text-ink-700 hover:bg-primary-50 hover:text-primary-800 active:scale-95 transition-transform"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Cart Icon (44x44px) */}
            <Link
              href="/cart"
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative w-11 h-11 rounded-xl flex items-center justify-center text-ink-700 hover:bg-primary-50 hover:text-primary-800 active:scale-95 transition-transform"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <motion.span
                  key={`${cartCount}-${cartBadgePulse}`}
                  initial={{ scale: 1.4 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className="absolute top-1 right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-primary-700 text-white text-[10px] font-bold flex items-center justify-center shadow-sm"
                >
                  {cartCount}
                </motion.span>
              )}
            </Link>

            {/* Desktop Auth / Avatar */}
            <div className="hidden md:flex items-center">
              {role === 'visitor' ? (
                <div className="flex items-center gap-2">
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
                      aria-label="Open account menu"
                      className="inline-flex items-center gap-1.5 rounded-full p-1 pr-2 hover:bg-primary-50 transition-colors"
                    >
                      <Avatar name="Divya Davane" size="sm" />
                      <ChevronDown className="w-3.5 h-3.5 text-ink-400" />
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

            {/* Mobile Hamburger Menu Button on RIGHT (44x44px) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-11 h-11 -mr-1.5 rounded-xl flex items-center justify-center text-ink-800 hover:bg-primary-50 active:scale-95 transition-transform"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Search Overlay */}
      <AnimatePresence>
        {fullSearchOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label="Search products"
            className="fixed inset-0 z-50 bg-white flex flex-col pt-safe pb-safe"
          >
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
              <form onSubmit={handleSearchSubmit} className="flex-1 relative">
                <Search className="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  autoFocus
                  inputMode="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search seeds, fertilizers, bio products..."
                  className="w-full h-12 rounded-xl border border-primary-300 bg-canvas pl-10 pr-9 text-base text-ink-900 placeholder:text-ink-400 focus:bg-white focus:border-primary-600 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search text"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-ink-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </form>
              <button
                type="button"
                onClick={() => setFullSearchOpen(false)}
                aria-label="Close search"
                className="w-11 h-11 rounded-xl flex items-center justify-center text-ink-600 hover:bg-primary-50 active:scale-95 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {searchQuery.trim() ? (
                suggestions.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase text-ink-400">
                      Matching Products ({suggestions.length})
                    </p>
                    <div className="divide-y divide-border rounded-2xl border border-border overflow-hidden">
                      {suggestions.map((p) => (
                        <Link
                          key={p.id}
                          href={`/products/${p.slug}`}
                          onClick={() => {
                            saveRecent(p.name);
                            setFullSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="flex items-center gap-3 p-3 bg-white active:bg-primary-50"
                        >
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-canvas border border-border shrink-0">
                            <Image
                              src={p.images[0]}
                              alt={p.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-ink-900 truncate">
                              {p.name}
                            </p>
                            <p className="text-xs text-ink-400">{p.categoryName}</p>
                          </div>
                          <span className="text-sm font-extrabold text-primary-800">
                            {formatINR(p.price)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center text-sm text-ink-400">
                    No products found for &ldquo;{searchQuery}&rdquo;
                  </div>
                )
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold uppercase text-ink-400">
                      Recent Searches
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {recentSearches.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setSearchQuery(term);
                          }}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-canvas border border-border text-sm font-medium text-ink-800 active:scale-95"
                        >
                          <Clock className="w-3.5 h-3.5 text-ink-400" />
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-bold uppercase text-ink-400">
                      Popular Right Now
                    </p>
                    <div className="space-y-2">
                      {catalogProducts.slice(0, 4).map((p) => (
                        <Link
                          key={p.id}
                          href={`/products/${p.slug}`}
                          onClick={() => setFullSearchOpen(false)}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl border border-border bg-canvas/50 active:bg-primary-50"
                        >
                          <span className="text-sm font-semibold text-ink-900 truncate">
                            {p.name}
                          </span>
                          <span className="text-sm font-bold text-primary-800 shrink-0">
                            {formatINR(p.price)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Slide-In Navigation Drawer (Right side, 85% width) */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        side="right"
        title={<AgriNexxaLogo />}
      >
        <div className="flex flex-col h-full justify-between gap-6">
          <div className="space-y-2">
            {/* User Card if logged in */}
            {role !== 'visitor' && (
              <div className="mb-4 rounded-2xl bg-primary-50 border border-primary-100 p-3.5 flex items-center gap-3">
                <Avatar name="Divya Davane" size="md" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-primary-900 truncate">
                    Divya Davane
                  </p>
                  <p className="text-xs text-primary-700 font-semibold capitalize">
                    {role} Account
                  </p>
                </div>
              </div>
            )}

            {/* Prominent Become an Agent / Agent Dashboard CTA */}
            {role === 'agent' || role === 'admin' ? (
              <Link
                href="/agent/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between w-full min-h-[48px] px-4 py-3 rounded-xl bg-primary-700 text-white font-bold text-sm shadow-soft active:scale-95 transition-transform mb-3"
              >
                <span className="inline-flex items-center gap-2.5">
                  <LayoutDashboard className="w-4 h-4" /> Agent Dashboard
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setBecomeAgentModalOpen(true);
                }}
                className="flex items-center justify-between w-full min-h-[48px] px-4 py-3 rounded-xl bg-primary-700 text-white font-bold text-sm shadow-soft active:scale-95 transition-transform mb-3"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Sprout className="w-4 h-4" /> Become an Agent
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {/* Main Nav Links */}
            <div className="space-y-1">
              {NAV_LINKS.map((link) => {
                const Icon = link.icon;
                const active =
                  link.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 min-h-[48px] px-3.5 rounded-xl text-[15px] font-semibold transition-colors active:scale-98',
                      active
                        ? 'bg-primary-50 text-primary-800 border border-primary-100'
                        : 'text-ink-900 hover:bg-canvas'
                    )}
                  >
                    <Icon className="w-5 h-5 text-primary-700 shrink-0" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}

              <Link
                href="/orders"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 min-h-[48px] px-3.5 rounded-xl text-[15px] font-semibold text-ink-900 hover:bg-canvas"
              >
                <Package className="w-5 h-5 text-primary-700 shrink-0" />
                <span>My Orders</span>
              </Link>

              {role === 'admin' && (
                <Link
                  href="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 min-h-[48px] px-3.5 rounded-xl text-[15px] font-semibold text-ink-900 hover:bg-canvas"
                >
                  <ShieldCheck className="w-5 h-5 text-primary-700 shrink-0" />
                  <span>Admin Panel</span>
                </Link>
              )}
            </div>
          </div>

          {/* Bottom Auth Controls */}
          <div className="pt-4 border-t border-border">
            {role === 'visitor' ? (
              <div className="grid grid-cols-2 gap-2.5">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" fullWidth className="h-12">
                    Login
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button fullWidth className="h-12">
                    Sign Up
                  </Button>
                </Link>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setRole('visitor');
                  toast.info('Signed out');
                }}
                className="w-full min-h-[48px] rounded-xl border border-red-200 bg-red-50/70 text-danger font-bold text-sm flex items-center justify-center gap-2 active:scale-95"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            )}
          </div>
        </div>
      </Drawer>
    </>
  );
}
