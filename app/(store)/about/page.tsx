'use client';

import React from 'react';
import Link from 'next/link';
import { Sprout, ShieldCheck, Users, TrendingUp, ArrowRight } from 'lucide-react';
import { Button, Card, HeroSeedlingIllustration } from '@/components/ui';
import { CountUp, FadeUp, PageTransition } from '@/components/motion';
import { useAppStore } from '@/stores/useAppStore';

export default function AboutPage() {
  const setBecomeAgentModalOpen = useAppStore((s) => s.setBecomeAgentModalOpen);

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-12">
        <section className="hero-gradient rounded-3xl border border-primary-100 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-primary-800 border border-primary-200">
              <Sprout className="w-4 h-4 text-primary-600" /> About Agronexa
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-primary-900 leading-tight">
              Empowering Indian Farmers Through Trust-Based Commerce
            </h1>
            <p className="text-sm sm:text-base text-ink-600 leading-relaxed">
              Agronexa connects rural farmers directly to certified seeds,
              organic fertilizers, and modern irrigation tools — while turning
              word-of-mouth trust into a transparent, auditable income stream
              through our zero-fee Customer-to-Agent program.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/products">
                <Button rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Explore Catalog
                </Button>
              </Link>
              <Button
                variant="outline"
                onClick={() => setBecomeAgentModalOpen(true)}
              >
                Join as Agent
              </Button>
            </div>
          </div>
          <div className="lg:col-span-5 max-w-sm mx-auto">
            <HeroSeedlingIllustration />
          </div>
        </section>

        <FadeUp className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card padding="lg" className="space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-ink-900">100% Genuine Inputs</h2>
            <p className="text-sm text-ink-600 leading-relaxed">
              Every product is lab-verified and sourced directly from certified
              agricultural producers with batch traceability.
            </p>
          </Card>

          <Card padding="lg" className="space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-ink-900">Zero-Friction Onboarding</h2>
            <p className="text-sm text-ink-600 leading-relaxed">
              Any customer can become a sales agent in one click using the exact
              same account — no separate login or joining fee.
            </p>
          </Card>

          <Card padding="lg" className="space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-ink-900">Transparent 10-Level Ledger</h2>
            <p className="text-sm text-ink-600 leading-relaxed">
              Every rupee earned from orders and registrations is recorded in an
              auditable wallet ledger with fast UPI/bank withdrawals.
            </p>
          </Card>
        </FadeUp>

        <Card padding="lg" className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold text-primary-800">
              <CountUp value={1248} suffix="+" />
            </p>
            <p className="text-xs text-ink-600 mt-1">Active Village Agents</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold text-primary-800">
              <CountUp value={5230} suffix="+" />
            </p>
            <p className="text-xs text-ink-600 mt-1">Delivered Orders</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold text-primary-800">
              <CountUp value={18} suffix="k+" />
            </p>
            <p className="text-xs text-ink-600 mt-1">Pin Codes Served</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold text-primary-800">
              <CountUp value={245000} currency />
            </p>
            <p className="text-xs text-ink-600 mt-1">Commissions Paid</p>
          </div>
        </Card>
      </div>
    </PageTransition>
  );
}
