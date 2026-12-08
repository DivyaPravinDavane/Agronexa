'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Sprout,
  UserPlus,
  Share2,
  Coins,
  Wallet,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Quote,
  ShieldCheck,
  Truck,
  Leaf,
  Sparkles,
} from 'lucide-react';
import {
  Button,
  Card,
  CategoryIconSvg,
  ErrorState,
  Skeleton,
} from '@/components/ui';
import {
  CountUp,
  DrawLine,
  ExpandCollapse,
  FadeUp,
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from '@/components/motion';
import { ProductCard } from '@/components/store/ProductCard';
import { WhatsAppFloat } from '@/components/store/WhatsAppFloat';
import { getCategories, getProducts } from '@/lib/fakeApi';
import { FAQS, TESTIMONIALS } from '@/data/products';
import { useAppStore } from '@/stores/useAppStore';

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Join',
    desc: 'Turn your existing customer account into an Agent in one tap — zero joining fees.',
  },
  {
    step: '02',
    icon: Share2,
    title: 'Share',
    desc: 'Send trackable product or store links on WhatsApp to farmers and traders.',
  },
  {
    step: '03',
    icon: Coins,
    title: 'Earn',
    desc: 'Earn multi-level commissions across up to 10 levels on delivered orders & sign-ups.',
  },
  {
    step: '04',
    icon: Wallet,
    title: 'Withdraw',
    desc: 'Withdraw directly to your UPI ID or bank account once you cross ₹500.',
  },
];

export default function HomePage() {
  const reduced = useReducedMotion();
  const setBecomeAgentModalOpen = useAppStore((s) => s.setBecomeAgentModalOpen);
  const role = useAppStore((s) => s.role);

  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const {
    data: categories,
    isLoading: catLoading,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const {
    data: products,
    isLoading: prodLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['popular-products'],
    queryFn: () => getProducts({ sort: 'popular' }),
  });

  const popularProducts = products?.slice(0, 4) ?? [];
  const heroParts = ['Agro', 'nexa'];

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-12 sm:space-y-16">
        {/* HERO SECTION — Editorial Macro Seedling Banner */}
        <section className="relative rounded-3xl border border-primary-100/90 shadow-soft-lg overflow-hidden bg-[#F2FAF3]">
          {/* Desktop Full-Bleed Right-Aligned Photographic Backdrop */}
          <div className="hidden lg:block absolute inset-0 pointer-events-none select-none overflow-hidden">
            <motion.div
              initial={reduced ? false : { scale: 1.04 }}
              animate={reduced ? undefined : { scale: [1.02, 1.06, 1.02] }}
              transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-y-0 right-0 w-[64%]"
            >
              <Image
                src="/images/hero-seedling.jpg"
                alt="Fresh green agricultural seedling growing in rich fertile soil at golden hour"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 65vw"
                className="object-cover object-center"
              />
            </motion.div>

            {/* Seamless Cream/Mint Scrim blending left negative space into the photo */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(95deg, #F3FBF4 0%, #F4FBF5 36%, rgba(244,251,245,0.92) 48%, rgba(244,251,245,0.42) 64%, rgba(244,251,245,0.06) 82%, rgba(255,247,230,0.08) 100%)',
              }}
            />

            {/* Subtle warm golden-hour sunlight bloom & floating bokeh particles */}
            <div
              className="absolute -top-12 right-10 w-72 h-72 rounded-full blur-3xl opacity-45"
              style={{
                background:
                  'radial-gradient(circle, rgba(253,224,71,0.55) 0%, rgba(245,158,11,0.12) 55%, transparent 75%)',
              }}
            />
            {!reduced && (
              <>
                <motion.span
                  animate={{ y: [-6, 8, -6], opacity: [0.35, 0.85, 0.35] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-16 right-[22%] w-2.5 h-2.5 rounded-full bg-amber-300/80 blur-[1px] shadow-[0_0_12px_rgba(251,191,36,0.9)]"
                />
                <motion.span
                  animate={{ y: [8, -10, 8], opacity: [0.25, 0.75, 0.25] }}
                  transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                  className="absolute top-36 right-[38%] w-2 h-2 rounded-full bg-amber-200/90 blur-[0.5px] shadow-[0_0_10px_rgba(253,224,71,0.85)]"
                />
                <motion.span
                  animate={{ y: [-5, 7, -5], opacity: [0.3, 0.7, 0.3] }}
                  transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                  className="absolute bottom-24 right-[14%] w-3 h-3 rounded-full bg-lime-200/70 blur-[1px]"
                />
              </>
            )}
          </div>

          {/* Mobile / Tablet Top Photographic Banner */}
          <div className="lg:hidden relative h-56 sm:h-64 w-full overflow-hidden">
            <Image
              src="/images/hero-seedling.jpg"
              alt="Fresh green agricultural seedling growing in fertile soil"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#F2FAF3] via-[#F2FAF3]/25 to-transparent" />
            <div className="absolute top-3.5 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-md border border-white/80 px-3 py-1 text-xs font-bold text-primary-900 shadow-sm">
              <Sprout className="w-3.5 h-3.5 text-primary-600" />
              Grow Together
            </div>
          </div>

          {/* Foreground Content Grid */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-end lg:items-center gap-6 px-5 pb-6 pt-2 sm:px-9 sm:pb-9 lg:p-12 lg:min-h-[430px]">
            <div className="lg:col-span-6 space-y-4 sm:space-y-5">
              {/* Top Pill Badge */}
              <div className="hidden lg:inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-sm border border-primary-200/80 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-primary-900 shadow-soft">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-500 opacity-70" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-600" />
                </span>
                <Sprout className="w-4 h-4 text-primary-600" />
                <span>Grow Together</span>
                <span className="text-primary-300">&bull;</span>
                <span className="text-primary-700 font-semibold">1,248+ Agents</span>
              </div>

              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-extrabold tracking-tight text-primary-900 leading-[1.04] flex flex-wrap">
                  {heroParts.map((part, idx) => (
                    <motion.span
                      key={part}
                      initial={reduced ? false : { opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.38, delay: idx * 0.08 }}
                      className={
                        idx === 1
                          ? 'bg-gradient-to-r from-primary-800 to-primary-500 bg-clip-text text-transparent'
                          : ''
                      }
                    >
                      {part}
                    </motion.span>
                  ))}
                </h1>

                <p className="text-base sm:text-xl font-bold text-primary-800 tracking-wide flex items-center gap-2.5">
                  <span>Shop</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                  <span>Share</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                  <span>Earn</span>
                </p>
              </div>

              <p className="text-sm sm:text-[15.5px] text-ink-600 max-w-md leading-relaxed">
                Turn your purchases into earnings with our multi-level agent
                program. Certified seeds, bio-nutrients, and crop care delivered
                across rural India.
              </p>

              {/* CTA Row */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/products">
                  <Button
                    size="lg"
                    className="shadow-soft-lg px-7"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Shop Now
                  </Button>
                </Link>
                {role === 'agent' ? (
                  <Link href="/agent/dashboard">
                    <Button
                      variant="outline"
                      size="lg"
                      className="bg-white/90 backdrop-blur-sm border-primary-300 hover:bg-white"
                    >
                      Agent Dashboard
                    </Button>
                  </Link>
                ) : (
                  <Button
                    variant="outline"
                    size="lg"
                    className="bg-white/90 backdrop-blur-sm border-primary-300 hover:bg-white"
                    onClick={() => setBecomeAgentModalOpen(true)}
                  >
                    Become an Agent
                  </Button>
                )}
              </div>

              {/* Structured Trust Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-sm border border-primary-100 px-3 py-1.5 text-xs font-semibold text-ink-900 shadow-sm">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                  100% Authentic Inputs
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-sm border border-primary-100 px-3 py-1.5 text-xs font-semibold text-ink-900 shadow-sm">
                  <Truck className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                  Rural Pin-Code Delivery
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-sm border border-primary-100 px-3 py-1.5 text-xs font-semibold text-ink-900 shadow-sm">
                  <Leaf className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                  Zero Joining Fee
                </span>
              </div>
            </div>

            {/* Subtle Floating Glassmorphic Highlight Card on Bottom-Right of Photo */}
            <div className="hidden lg:flex lg:col-span-6 justify-end items-end self-end">
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.25 }}
                className="rounded-2xl bg-white/85 backdrop-blur-md border border-white/80 shadow-soft-lg px-4 py-3 flex items-center gap-3 max-w-xs"
              >
                <span className="w-10 h-10 rounded-xl bg-primary-700 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Sparkles className="w-5 h-5" />
                </span>
                <div className="text-left">
                  <p className="text-xs font-extrabold text-primary-900">
                    Up to 10-Level Commissions
                  </p>
                  <p className="text-[11px] text-ink-600 mt-0.5">
                    Instant ledger credit &amp; direct UPI payouts
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* SHOP BY CATEGORY */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-ink-900">
                Shop by Category
              </h2>
              <p className="text-xs sm:text-sm text-ink-600 mt-0.5">
                Trusted agri inputs tailored for every crop stage
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary-700 hover:text-primary-800 whitespace-nowrap"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {catLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="flex sm:grid sm:grid-cols-5 gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
              {(categories ?? []).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className="snap-start shrink-0 w-32 sm:w-auto group bg-white rounded-2xl border border-border p-4 shadow-soft hover:shadow-soft-lg hover:-translate-y-1 hover:border-primary-300 transition-all flex flex-col items-center text-center gap-2.5"
                >
                  <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-700 group-hover:bg-primary-700 group-hover:text-white transition-colors flex items-center justify-center">
                    <CategoryIconSvg slug={cat.slug} className="w-7 h-7" />
                  </div>
                  <span className="text-sm font-bold text-ink-900">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* POPULAR PRODUCTS */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-ink-900">
                Popular Products
              </h2>
              <p className="text-xs sm:text-sm text-ink-600 mt-0.5">
                Top-selling inputs shared by Agronexa agents this week
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary-700 hover:text-primary-800 whitespace-nowrap"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isError ? (
            <ErrorState
              message={(error as Error)?.message}
              onRetry={() => refetch()}
            />
          ) : prodLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[...Array(4)].map((_, i) => (
                <Card key={i} padding="sm" className="space-y-3">
                  <Skeleton className="h-44 rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-10 rounded-xl" />
                </Card>
              ))}
            </div>
          ) : (
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {popularProducts.map((product) => (
                <StaggerItem key={product.id}>
                  <ProductCard product={product} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </section>

        {/* HOW IT WORKS (4 animated steps with connecting DrawLine) */}
        <section className="space-y-6">
          <FadeUp className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-700 bg-primary-50 border border-primary-200 px-3 py-1 rounded-full">
              How It Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-900 mt-3">
              From Buyer to Earning Agent in 4 Simple Steps
            </h2>
            <p className="text-sm text-ink-600 mt-2">
              No complex registration or inventory needed. Share what already
              works on your farm.
            </p>
          </FadeUp>

          <div className="relative">
            {/* Connecting dashed line on desktop */}
            <div className="hidden lg:block absolute top-14 left-24 right-24 pointer-events-none">
              <DrawLine
                d="M 10 20 Q 150 2 300 20 T 590 20"
                className="w-full h-10"
              />
            </div>

            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
              {HOW_IT_WORKS.map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.step}>
                    <Card
                      hover
                      className="h-full flex flex-col items-start gap-3"
                    >
                      <div className="w-full flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center">
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-extrabold text-primary-500 bg-primary-50 px-2.5 py-1 rounded-full">
                          STEP {item.step}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-ink-900">
                        {item.title}
                      </h3>
                      <p className="text-sm text-ink-600 leading-relaxed">
                        {item.desc}
                      </p>
                    </Card>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          </div>
        </section>

        {/* BECOME AN AGENT BANNER WITH LIVE COUNT-UP STATS */}
        <FadeUp>
          <section className="rounded-3xl bg-primary-900 text-white p-6 sm:p-10 lg:p-12 shadow-soft-lg relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-primary-200">
                  <Sprout className="w-3.5 h-3.5" /> Multi-Level Agent Program
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
                  Grow Your Rural Network &amp; Earn on Every Harvest
                </h2>
                <p className="text-sm sm:text-base text-primary-100/90 max-w-xl">
                  Join 1,248+ farmer-traders and Krishi advisors earning weekly
                  UPI payouts across Maharashtra, MP, and Karnataka.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Button
                    onClick={() => setBecomeAgentModalOpen(true)}
                    className="!bg-white !text-primary-900 hover:!bg-primary-50 !border-white"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Start Earning Free
                  </Button>
                  <Link href="/join?ref=DIVYA1023">
                    <Button
                      variant="ghost"
                      className="!text-white hover:!bg-white/10 border border-white/25"
                    >
                      See Earning Example
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/10 border border-white/15 p-4 text-center">
                  <p className="text-xl sm:text-2xl font-extrabold text-white">
                    <CountUp value={1248} suffix="+" />
                  </p>
                  <p className="text-xs text-primary-200 mt-1">Active Agents</p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-4 text-center">
                  <p className="text-xl sm:text-2xl font-extrabold text-white">
                    <CountUp value={5230} suffix="+" />
                  </p>
                  <p className="text-xs text-primary-200 mt-1">Orders Fulfilled</p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-4 text-center">
                  <p className="text-xl sm:text-2xl font-extrabold text-primary-200">
                    <CountUp value={245000} currency />
                  </p>
                  <p className="text-xs text-primary-200 mt-1">Paid Out</p>
                </div>
              </div>
            </div>
          </section>
        </FadeUp>

        {/* TESTIMONIALS CAROUSEL + FAQ ACCORDION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Testimonials */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-ink-900">
                Trusted by Farmer-Traders
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() =>
                    setTestimonialIdx(
                      (i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
                    )
                  }
                  className="w-9 h-9 rounded-xl border border-border bg-white flex items-center justify-center hover:bg-primary-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() =>
                    setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length)
                  }
                  className="w-9 h-9 rounded-xl border border-border bg-white flex items-center justify-center hover:bg-primary-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <Card padding="lg" className="relative overflow-hidden min-h-[235px] flex flex-col justify-between">
              <Quote className="w-9 h-9 text-primary-200 mb-3" />
              <p className="text-sm sm:text-base text-ink-900 leading-relaxed font-medium">
                &ldquo;{TESTIMONIALS[testimonialIdx].quote}&rdquo;
              </p>
              <div className="flex items-center justify-between gap-3 pt-5 mt-5 border-t border-border">
                <div>
                  <p className="text-sm font-bold text-ink-900">
                    {TESTIMONIALS[testimonialIdx].name}
                  </p>
                  <p className="text-xs text-ink-600">
                    {TESTIMONIALS[testimonialIdx].role} •{' '}
                    {TESTIMONIALS[testimonialIdx].location}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-primary-50 border border-primary-200 text-xs font-bold text-primary-800">
                  {TESTIMONIALS[testimonialIdx].earned}
                </span>
              </div>
            </Card>

            <div className="flex justify-center gap-2">
              {TESTIMONIALS.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  aria-label={`View testimonial from ${t.name}`}
                  onClick={() => setTestimonialIdx(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === testimonialIdx
                      ? 'w-7 bg-primary-700'
                      : 'w-2 bg-primary-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-ink-900">
              Frequently Asked Questions
            </h2>
            <div className="space-y-2.5">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className="rounded-2xl bg-white border border-border overflow-hidden shadow-soft"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left text-sm font-bold text-ink-900 hover:bg-primary-50/40 transition-colors"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-primary-700 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <ExpandCollapse isOpen={isOpen}>
                      <div className="px-5 pb-4 text-sm text-ink-600 leading-relaxed border-t border-border/60 pt-3">
                        {faq.a}
                      </div>
                    </ExpandCollapse>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <WhatsAppFloat />
    </PageTransition>
  );
}
