'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Sprout,
  ShieldCheck,
  Truck,
  Leaf,
  Star,
  HelpCircle,
  UserPlus,
  Share2,
  Coins,
  Wallet,
} from 'lucide-react';
import { BottomSheet, Button } from '@/components/ui';
import { HeroVisual } from './HeroVisual';
import { useAppStore } from '@/stores/useAppStore';

const TRUST_CARDS = [
  {
    icon: ShieldCheck,
    title: '100% Authentic Inputs',
    sub: 'Certified farm brands',
  },
  {
    icon: Truck,
    title: 'Rural Pin-Code Delivery',
    sub: '18,000+ pin codes',
  },
  {
    icon: Leaf,
    title: 'Zero Joining Fee',
    sub: 'Free agent upgrade',
  },
];

const AVATAR_INITIALS = ['R', 'D', 'S', 'V'];

export function Hero() {
  const reduced = useReducedMotion();
  const role = useAppStore((s) => s.role);
  const setBecomeAgentModalOpen = useAppStore((s) => s.setBecomeAgentModalOpen);
  const [earningSheetOpen, setEarningSheetOpen] = useState(false);

  return (
    <>
      <section className="relative rounded-3xl border border-primary-100/90 hero-gradient shadow-soft-lg overflow-hidden p-5 sm:p-8 lg:p-12">
        {/* Subtle decorative leaf pattern */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 180"
          className="pointer-events-none select-none absolute -top-10 -right-10 w-44 h-44 text-primary-500/[0.07]"
          fill="currentColor"
        >
          <path d="M160 20C100 22 45 65 30 140C95 135 145 90 160 20Z" />
        </svg>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-7 md:gap-8 lg:gap-10">
          {/* 1. VISUAL FIRST ON MOBILE (Right column on md+) */}
          <div className="order-1 md:order-2 md:col-span-6 pb-2 md:pb-0">
            <HeroVisual />
          </div>

          {/* 2–8. CONTENT COLUMN (Below visual on mobile, Left on md+) */}
          <div className="order-2 md:order-1 md:col-span-6 space-y-3.5 sm:space-y-4 min-w-0">
            {/* 2. Pill Badge */}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-primary-200 px-3 py-1 text-xs font-bold text-primary-800 shadow-sm">
              <Sprout className="w-3.5 h-3.5 text-primary-600" />
              Grow Together
            </span>

            {/* 3. Fluid H1 + 4. Subhead */}
            <div className="space-y-1.5">
              <motion.h1
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="text-fluid-h1 font-extrabold text-primary-900"
              >
                Agro
                <span className="bg-gradient-to-r from-primary-700 to-primary-500 bg-clip-text text-transparent">
                  nexa
                </span>
              </motion.h1>

              <p className="text-[20px] sm:text-[22px] font-semibold text-primary-700 tracking-wide">
                Shop &bull; Share &bull; Earn
              </p>
            </div>

            {/* 5. Paragraph (15px, line-clamp-4 on very small screens) */}
            <p className="text-[15px] sm:text-base text-ink-600 leading-relaxed max-w-lg max-[360px]:line-clamp-4">
              Turn your purchases into earnings with our multi-level agent
              program. Certified seeds, organic fertilizers, and crop care
              delivered across rural India.
            </p>

            {/* 6. Stacked Full-Width CTA Buttons on Mobile, Row on sm+ */}
            <div className="space-y-2.5 pt-1">
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/products" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    fullWidth
                    className="h-12 sm:px-7 shadow-soft"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Shop Now
                  </Button>
                </Link>

                {role === 'agent' ? (
                  <Link href="/agent/dashboard" className="w-full sm:w-auto">
                    <Button
                      variant="outline"
                      size="lg"
                      fullWidth
                      className="h-12 bg-white/90"
                    >
                      Agent Dashboard
                    </Button>
                  </Link>
                ) : (
                  <Button
                    variant="outline"
                    size="lg"
                    fullWidth
                    className="h-12 sm:w-auto bg-white/90"
                    onClick={() => setBecomeAgentModalOpen(true)}
                  >
                    Become an Agent
                  </Button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setEarningSheetOpen(true)}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-primary-700 hover:text-primary-800 underline underline-offset-4 active:scale-95 transition-transform"
              >
                <HelpCircle className="w-4 h-4" />
                See how earning works
              </button>
            </div>

            {/* 7. Social Proof Row */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-0.5 text-sm">
              <div className="flex -space-x-2" aria-hidden="true">
                {AVATAR_INITIALS.map((ch, idx) => (
                  <span
                    key={ch}
                    className={`w-7 h-7 rounded-full border-2 border-white text-[11px] font-extrabold flex items-center justify-center ${
                      idx % 2 === 0
                        ? 'bg-primary-700 text-white'
                        : 'bg-primary-100 text-primary-900'
                    }`}
                  >
                    {ch}
                  </span>
                ))}
              </div>
              <span className="font-semibold text-ink-900">
                1,248+ agents joined
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-ink-900 bg-white/80 border border-primary-100 px-2 py-0.5 rounded-full text-xs">
                <Star className="w-3.5 h-3.5 fill-accent-orange text-accent-orange" />
                4.8
              </span>
            </div>

            {/* 8. Horizontal Scroll-Snap Trust Badges */}
            <div className="flex gap-3 overflow-x-auto hide-scrollbar snap-x snap-mandatory -mx-5 px-5 pt-2 sm:mx-0 sm:px-0">
              {TRUST_CARDS.map((t) => {
                const Icon = t.icon;
                return (
                  <div
                    key={t.title}
                    className="snap-start shrink-0 flex items-center gap-2.5 rounded-2xl bg-white/90 border border-primary-100 px-3 py-2.5 shadow-sm"
                  >
                    <span className="w-9 h-9 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="leading-tight">
                      <p className="text-xs font-bold text-ink-900 whitespace-nowrap">
                        {t.title}
                      </p>
                      <p className="text-[11px] text-ink-600 whitespace-nowrap">
                        {t.sub}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* "See how earning works" Mobile BottomSheet */}
      <BottomSheet
        open={earningSheetOpen}
        onClose={() => setEarningSheetOpen(false)}
        title="How Agronexa Earning Works"
        footer={
          <Button
            fullWidth
            size="lg"
            onClick={() => {
              setEarningSheetOpen(false);
              setBecomeAgentModalOpen(true);
            }}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Join Agent Program Free
          </Button>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-600 leading-relaxed">
            Every customer account can unlock agent commissions in one click —
            no joining fees or stock holding required.
          </p>
          <div className="space-y-3">
            {[
              {
                icon: UserPlus,
                title: '1. Join in One Tap',
                desc: 'Activate your referral code instantly with your existing account.',
              },
              {
                icon: Share2,
                title: '2. Share on WhatsApp',
                desc: 'Send trackable product or store links to farmers and traders.',
              },
              {
                icon: Coins,
                title: '3. Earn Across 10 Levels',
                desc: 'Earn 5% at L1, 3% at L2, 2% at L3 and up to Level 10 on delivered orders.',
              },
              {
                icon: Wallet,
                title: '4. Direct UPI Payouts',
                desc: 'Request withdrawals from ₹500 directly to your verified UPI or bank.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl bg-canvas border border-border p-3.5"
                >
                  <span className="w-10 h-10 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink-900">{item.title}</p>
                    <p className="text-xs text-ink-600 mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
