'use client';

import React from 'react';
import Link from 'next/link';
import {
  AgriNexxaLogo,
  HeroSeedlingIllustration,
  LeafWatermark,
} from '@/components/ui';

export function AuthSplitShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Illustration Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white p-10 flex-col justify-between relative overflow-hidden">
        <Link href="/" className="relative z-10">
          <AgriNexxaLogo variant="dark" />
        </Link>

        <div className="space-y-6 relative z-10 my-8">
          <div className="max-w-xs mx-auto bg-white/10 rounded-3xl p-4 backdrop-blur-sm border border-white/15">
            <HeroSeedlingIllustration />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-primary-200">
              Shop • Share • Earn
            </p>
            <h2 className="text-2xl font-extrabold leading-snug">
              Grow Your Income With Every Farm Order
            </h2>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-4 text-sm text-primary-100 leading-relaxed">
            &ldquo;I share Agronexa product links in our village WhatsApp
            group and earn ₹12,000+ every month right into my UPI.&rdquo;
            <p className="text-xs font-bold text-white mt-2">
              — Ramesh Jadhav, Nashik (Silver Agent)
            </p>
          </div>
        </div>

        <p className="text-xs text-primary-200/80 relative z-10">
          © 2026 Agronexa • Trusted by 1,248+ Agri Agents across India
        </p>
        <LeafWatermark dark className="absolute -bottom-8 -right-8 w-56 h-56" />
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center p-5 sm:p-10 bg-canvas">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex justify-center">
            <Link href="/">
              <AgriNexxaLogo />
            </Link>
          </div>
          <div className="text-center lg:text-left">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
              {title}
            </h1>
            <p className="text-sm text-ink-600 mt-1">{subtitle}</p>
          </div>
          <div className="bg-white rounded-2xl border border-border shadow-soft p-6 sm:p-7">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
