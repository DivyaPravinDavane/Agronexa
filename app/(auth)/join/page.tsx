'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Sprout,
  UserPlus,
  Share2,
  Coins,
  Wallet,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import {
  AgriNexxaLogo,
  Button,
  Card,
  Input,
  PasswordInput,
  Skeleton,
} from '@/components/ui';
import { FadeUp, PageTransition } from '@/components/motion';
import { formatINR } from '@/lib/format';
import { toast } from 'sonner';

const joinSchema = z.object({
  name: z.string().min(2, 'Enter your full name'),
  mobile: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number'),
  password: z.string().min(6, 'At least 6 characters'),
});

const EXAMPLE_ROWS = [
  { level: 'Level 1 (Direct)', agent: 'Agent A', rate: '5%', earn: 500 },
  { level: 'Level 2', agent: 'Agent B', rate: '3%', earn: 300 },
  { level: 'Level 3', agent: 'Agent C', rate: '2%', earn: 200 },
];

function JoinContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCode = searchParams.get('ref')?.toUpperCase() || 'DIVYA1023';
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof joinSchema>>({
    resolver: zodResolver(joinSchema),
  });

  const onSubmit = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    toast.success(`Joined under ${refCode}! Verify OTP to activate.`);
    router.push('/otp');
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-canvas">
        <header className="bg-white border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between max-w-7xl mx-auto">
          <Link href="/">
            <AgriNexxaLogo />
          </Link>
          <Link href="/login">
            <Button variant="soft" size="sm">
              Already an Agent? Login
            </Button>
          </Link>
        </header>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
          {/* Hero + Sign-up form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-100 border border-primary-200 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-primary-900">
                <Sprout className="w-4 h-4 text-primary-700" />
                Divya Davane invited you ({refCode})
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-primary-900 leading-tight">
                Shop Quality Agri Inputs &amp; Earn Up to 10 Levels Deep
              </h1>
              <p className="text-sm sm:text-base text-ink-600 leading-relaxed max-w-xl">
                Join India’s farmer-first referral commerce platform. No joining
                fee, no stock holding — share product links on WhatsApp and get
                paid directly to UPI.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {[
                  { icon: UserPlus, label: 'Join Free' },
                  { icon: Share2, label: 'Share Links' },
                  { icon: Coins, label: 'Earn 10 Levels' },
                  { icon: Wallet, label: 'UPI Payouts' },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <div
                      key={s.label}
                      className="rounded-2xl bg-white border border-border p-3.5 text-center shadow-soft"
                    >
                      <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center mx-auto mb-1.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-bold text-ink-900">{s.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <Card padding="lg" className="lg:col-span-5 space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-ink-900">
                  Claim Your Free Agent Spot
                </h2>
                <p className="text-xs text-primary-700 font-semibold mt-0.5">
                  Referred by Divya Davane • Code: {refCode}
                </p>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
                <Input
                  label="Full Name"
                  placeholder="Enter your name"
                  error={errors.name?.message}
                  {...register('name')}
                />
                <Input
                  label="Mobile Number"
                  leftAddon="+91"
                  placeholder="9823456789"
                  maxLength={10}
                  error={errors.mobile?.message}
                  {...register('mobile')}
                />
                <PasswordInput
                  label="Set Password"
                  placeholder="Minimum 6 characters"
                  error={errors.password?.message}
                  {...register('password')}
                />
                <Button
                  type="submit"
                  fullWidth
                  size="lg"
                  loading={loading}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Join Agronexa Free
                </Button>
              </form>
            </Card>
          </div>

          {/* Earning Example Card (PRD ₹10,000 example) */}
          <FadeUp>
            <Card padding="lg" className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-extrabold text-ink-900">
                    Transparent Commission Example
                  </h2>
                  <p className="text-sm text-ink-600">
                    When a buyer in your network places a{' '}
                    <strong>{formatINR(10000)}</strong> delivered order:
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 border border-primary-200 text-xs font-bold text-primary-800">
                  <CheckCircle2 className="w-4 h-4" /> Automatic Ledger Credit
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {EXAMPLE_ROWS.map((row) => (
                  <div
                    key={row.level}
                    className="rounded-2xl bg-canvas border border-border p-4 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-semibold text-primary-700">
                        {row.level}
                      </p>
                      <p className="text-sm font-bold text-ink-900 mt-0.5">
                        {row.agent} ({row.rate})
                      </p>
                    </div>
                    <span className="text-lg font-extrabold text-primary-800">
                      +{formatINR(row.earn)}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </FadeUp>
        </div>
      </div>
    </PageTransition>
  );
}

export default function JoinPage() {
  return (
    <Suspense fallback={<div className="p-8 max-w-4xl mx-auto"><Skeleton className="h-96 rounded-2xl" /></div>}>
      <JoinContent />
    </Suspense>
  );
}
