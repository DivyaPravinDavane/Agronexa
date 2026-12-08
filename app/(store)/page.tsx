'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Sprout,
  UserPlus,
  Share2,
  Coins,
  Wallet,
  ChevronDown,
  Quote,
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
import { Hero } from '@/components/home/Hero';
import { StatsStrip } from '@/components/home/StatsStrip';
import { ProductCard } from '@/components/store/ProductCard';
import { WhatsAppFloat } from '@/components/store/WhatsAppFloat';
import { getCategories, getProducts } from '@/lib/fakeApi';
import { FAQS, TESTIMONIALS } from '@/data/products';
import { useAppStore } from '@/stores/useAppStore';

const HOW_IT_WORKS = [
  {
    step: '1',
    icon: UserPlus,
    title: 'Join',
    desc: 'Turn your existing customer account into an Agent in one tap — zero joining fees.',
  },
  {
    step: '2',
    icon: Share2,
    title: 'Share',
    desc: 'Send trackable product or store links on WhatsApp to farmers and traders.',
  },
  {
    step: '3',
    icon: Coins,
    title: 'Earn',
    desc: 'Earn multi-level commissions across up to 10 levels on delivered orders & sign-ups.',
  },
  {
    step: '4',
    icon: Wallet,
    title: 'Withdraw',
    desc: 'Withdraw directly to your UPI ID or bank account once you cross ₹500.',
  },
];

export default function HomePage() {
  const setBecomeAgentModalOpen = useAppStore((s) => s.setBecomeAgentModalOpen);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const { data: categories, isLoading: catLoading } = useQuery({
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

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const cardW = el.clientWidth * 0.84;
    const next = Math.round(el.scrollLeft / Math.max(1, cardW));
    setTestimonialIdx(Math.min(TESTIMONIALS.length - 1, Math.max(0, next)));
  };

  const scrollToTestimonial = (idx: number) => {
    setTestimonialIdx(idx);
    const el = carouselRef.current;
    if (!el) return;
    const cardW = el.clientWidth * 0.84;
    el.scrollTo({ left: idx * cardW, behavior: 'smooth' });
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8 space-y-10 md:space-y-16">
        {/* 1. MOBILE-FIRST HERO + 2x2 STATS STRIP */}
        <div className="space-y-4 sm:space-y-6">
          <Hero />
          <StatsStrip />
        </div>

        {/* 2. SHOP BY CATEGORY (scroll-snap 80px tiles with peek on mobile, 5-col desktop) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-fluid-h2 font-extrabold text-ink-900">
                Shop by Category
              </h2>
              <p className="text-sm text-ink-600 mt-0.5">
                Trusted agri inputs for every crop stage
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 min-h-[44px] px-2 text-sm font-bold text-primary-700 hover:text-primary-800 whitespace-nowrap shrink-0"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {catLoading ? (
            <div className="flex gap-3 overflow-hidden">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="w-24 h-28 rounded-2xl shrink-0" />
              ))}
            </div>
          ) : (
            <div className="flex md:grid md:grid-cols-5 lg:grid-cols-7 gap-3 overflow-x-auto hide-scrollbar snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-1">
              {(categories ?? []).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className="snap-start shrink-0 w-[92px] md:w-auto group bg-white rounded-2xl border border-border p-3 shadow-soft hover-lift hover:border-primary-300 transition-all flex flex-col items-center text-center gap-2 active:scale-95"
                >
                  <div className="w-[60px] h-[60px] sm:w-14 sm:h-14 rounded-2xl bg-primary-50 text-primary-700 group-hover:bg-primary-700 group-hover:text-white transition-colors flex items-center justify-center">
                    <CategoryIconSvg slug={cat.slug} className="w-7 h-7" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-ink-900 line-clamp-2 leading-tight">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 3. POPULAR PRODUCTS (2-col mobile, 3-col md, 4-col lg) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-fluid-h2 font-extrabold text-ink-900">
                Popular Products
              </h2>
              <p className="text-sm text-ink-600 mt-0.5">
                Top-selling inputs shared by agents this week
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 min-h-[44px] px-2 text-sm font-bold text-primary-700 hover:text-primary-800 whitespace-nowrap shrink-0"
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
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {[...Array(4)].map((_, i) => (
                <Card key={i} padding="sm" className="space-y-2.5">
                  <Skeleton className="aspect-square rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-10 rounded-xl" />
                </Card>
              ))}
            </div>
          ) : (
            <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {popularProducts.map((product) => (
                <StaggerItem key={product.id}>
                  <ProductCard product={product} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </section>

        {/* 4. HOW IT WORKS (Vertical Timeline on Mobile, 4-Col Horizontal at lg) */}
        <section className="space-y-6">
          <FadeUp className="text-left sm:text-center max-w-2xl sm:mx-auto">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-700 bg-primary-50 border border-primary-200 px-3 py-1 rounded-full">
              How It Works
            </span>
            <h2 className="text-fluid-h2 font-extrabold text-ink-900 mt-2.5">
              From Buyer to Earning Agent in 4 Steps
            </h2>
            <p className="text-sm sm:text-base text-ink-600 mt-1.5">
              No complex registration or inventory needed. Share what already
              works on your farm.
            </p>
          </FadeUp>

          {/* Mobile/Tablet Vertical Timeline */}
          <ol className="lg:hidden relative space-y-4 pl-2">
            <div
              aria-hidden="true"
              className="absolute left-[23px] top-6 bottom-6 w-0.5 bg-primary-200"
            />
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.step} className="relative flex items-start gap-4">
                  <span className="relative z-10 w-8 h-8 rounded-full bg-primary-700 text-white text-sm font-extrabold flex items-center justify-center shrink-0 mt-3 shadow-sm">
                    {item.step}
                  </span>
                  <Card padding="sm" className="flex-1 flex items-start gap-3">
                    <span className="w-10 h-10 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-ink-900">
                        {item.title}
                      </h3>
                      <p className="text-sm text-ink-600 mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ol>

          {/* Desktop 4-Col Horizontal */}
          <div className="hidden lg:block relative">
            <div className="absolute top-14 left-24 right-24 pointer-events-none">
              <DrawLine
                d="M 10 20 Q 150 2 300 20 T 590 20"
                className="w-full h-10"
              />
            </div>
            <StaggerContainer className="grid grid-cols-4 gap-5 relative z-10">
              {HOW_IT_WORKS.map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.step}>
                    <Card hover className="h-full flex flex-col items-start gap-3">
                      <div className="w-full flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center">
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-extrabold text-primary-700 bg-primary-50 px-2.5 py-1 rounded-full">
                          STEP 0{item.step}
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

        {/* 5. BECOME AN AGENT BANNER (Stacked mobile CTA + compact 3-col stats) */}
        <FadeUp>
          <section className="rounded-3xl bg-primary-900 text-white p-5 sm:p-10 lg:p-12 shadow-soft-lg relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center relative z-10">
              <div className="lg:col-span-7 space-y-3.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-primary-200">
                  <Sprout className="w-3.5 h-3.5" /> Multi-Level Agent Program
                </span>
                <h2 className="text-fluid-h2 font-extrabold leading-tight">
                  Grow Your Rural Network &amp; Earn on Every Harvest
                </h2>
                <p className="text-[15px] text-primary-100/90 max-w-xl leading-relaxed">
                  Join 1,248+ farmer-traders and Krishi advisors earning weekly
                  UPI payouts across Maharashtra, MP, and Karnataka.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Button
                    fullWidth
                    size="lg"
                    onClick={() => setBecomeAgentModalOpen(true)}
                    className="h-12 sm:w-auto !bg-white !text-primary-900 hover:!bg-primary-50 !border-white"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Start Earning Free
                  </Button>
                  <Link href="/join?ref=AGR-DIVYA" className="w-full sm:w-auto">
                    <Button
                      fullWidth
                      size="lg"
                      variant="ghost"
                      className="h-12 !text-white hover:!bg-white/10 border border-white/25"
                    >
                      See Earning Example
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Compact 3-Column Stats Row */}
              <div className="lg:col-span-5 grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="rounded-2xl bg-white/10 border border-white/15 p-3 sm:p-4 text-center">
                  <p className="text-base sm:text-2xl font-extrabold text-white">
                    <CountUp value={1248} suffix="+" />
                  </p>
                  <p className="text-[11px] sm:text-xs text-primary-200 mt-0.5">
                    Agents
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-3 sm:p-4 text-center">
                  <p className="text-base sm:text-2xl font-extrabold text-white">
                    <CountUp value={5230} suffix="+" />
                  </p>
                  <p className="text-[11px] sm:text-xs text-primary-200 mt-0.5">
                    Orders
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-3 sm:p-4 text-center">
                  <p className="text-base sm:text-2xl font-extrabold text-primary-200">
                    <CountUp value={245000} currency />
                  </p>
                  <p className="text-[11px] sm:text-xs text-primary-200 mt-0.5">
                    Paid Out
                  </p>
                </div>
              </div>
            </div>
          </section>
        </FadeUp>

        {/* 6. SWIPEABLE TESTIMONIALS + 48px FAQ ACCORDION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Swipeable Testimonials Carousel with Peek */}
          <div className="lg:col-span-6 space-y-4 min-w-0">
            <h2 className="text-fluid-h2 font-extrabold text-ink-900">
              Trusted by Farmer-Traders
            </h2>

            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              className="flex gap-3.5 overflow-x-auto hide-scrollbar snap-x snap-mandatory -mx-4 px-4 lg:mx-0 lg:px-0 pb-1"
            >
              {TESTIMONIALS.map((t) => (
                <div
                  key={t.id}
                  className="snap-start shrink-0 w-[86%] sm:w-[72%] lg:w-full"
                >
                  <Card
                    padding="md"
                    className="h-full min-h-[220px] flex flex-col justify-between"
                  >
                    <div>
                      <Quote className="w-8 h-8 text-primary-200 mb-2.5" />
                      <p className="text-[15px] text-ink-900 leading-relaxed font-medium">
                        &ldquo;{t.quote}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-4 mt-4 border-t border-border">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-ink-900 truncate">
                          {t.name}
                        </p>
                        <p className="text-xs text-ink-600 truncate">
                          {t.location}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-primary-50 border border-primary-200 text-xs font-bold text-primary-800 shrink-0">
                        {t.earned}
                      </span>
                    </div>
                  </Card>
                </div>
              ))}
            </div>

            <div className="flex justify-center gap-2">
              {TESTIMONIALS.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  aria-label={`View testimonial from ${t.name}`}
                  onClick={() => scrollToTestimonial(idx)}
                  className="min-h-[32px] min-w-[24px] flex items-center justify-center"
                >
                  <span
                    className={`h-2 rounded-full transition-all ${
                      idx === testimonialIdx
                        ? 'w-7 bg-primary-700'
                        : 'w-2 bg-primary-200'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* FAQ Accordion (min-h-[48px] headers, one open at a time) */}
          <div className="lg:col-span-6 space-y-4 min-w-0">
            <h2 className="text-fluid-h2 font-extrabold text-ink-900">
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
                      className="w-full min-h-[52px] flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left text-[15px] font-bold text-ink-900 hover:bg-primary-50/40 transition-colors"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-primary-700 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <ExpandCollapse isOpen={isOpen}>
                      <div className="px-4 sm:px-5 pb-4 text-sm text-ink-600 leading-relaxed border-t border-border/60 pt-3">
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
