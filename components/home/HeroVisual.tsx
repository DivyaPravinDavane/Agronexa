'use client';

import React from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { TrendingUp, Sparkles } from 'lucide-react';

// Tiny mint-green SVG blur placeholder for zero CLS
const HERO_BLUR_DATA_URL =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iMzAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjMwIiBmaWxsPSIjRERGMUUwIi8+PC9zdmc+';

export function HeroVisual() {
  const reduced = useReducedMotion();

  return (
    <div className="relative w-full">
      {/* Main Arched / Organic Rounded Photographic Card (220-260px tall on mobile so H1 fits above the fold) */}
      <motion.div
        animate={reduced ? undefined : { y: [0, -4, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="relative w-full h-[225px] xs:h-[245px] sm:h-[270px] md:h-[340px] lg:h-[400px] aspect-[4/3] rounded-[24px] md:rounded-tl-[72px] md:rounded-tr-[28px] md:rounded-br-[72px] md:rounded-bl-[28px] overflow-hidden border-[3px] border-white shadow-[0_14px_34px_rgba(27,122,56,0.18)] bg-primary-100"
      >
        <Image
          src="/images/hero-seedling.jpg"
          alt="Healthy young green seedling growing in fertile dark soil at golden hour"
          fill
          priority
          placeholder="blur"
          blurDataURL={HERO_BLUR_DATA_URL}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover object-center"
        />
        {/* Gentle bottom vignette for floating glass card readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary-900/25 via-transparent to-transparent pointer-events-none" />
      </motion.div>

      {/* ONE Floating Glass Card on Mobile (bottom-left overlapping edge) */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15 }}
        className="absolute -bottom-3 left-3 sm:left-4 z-10 rounded-2xl bg-white/92 backdrop-blur-md border border-white shadow-soft-lg px-3.5 py-2.5 flex items-center gap-2.5"
      >
        <span className="w-9 h-9 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center shrink-0">
          <TrendingUp className="w-4 h-4" />
        </span>
        <div className="leading-tight">
          <p className="text-[11px] font-semibold text-ink-600">This Month</p>
          <p className="text-sm font-extrabold text-primary-900 flex items-center gap-1.5">
            <span>₹4,200</span>
            <span className="text-[11px] font-bold text-success bg-primary-50 px-1.5 py-0.5 rounded-full">
              ↑12%
            </span>
          </p>
        </div>
      </motion.div>

      {/* Secondary Floating Glass Card — hidden on mobile, visible md+ */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.25 }}
        className="hidden md:flex absolute -top-3 right-4 z-10 rounded-2xl bg-white/92 backdrop-blur-md border border-white shadow-soft-lg px-3.5 py-2.5 items-center gap-2.5"
      >
        <span className="w-9 h-9 rounded-xl bg-primary-700 text-white flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" />
        </span>
        <div className="leading-tight">
          <p className="text-xs font-extrabold text-primary-900">10-Level Tree</p>
          <p className="text-[11px] text-ink-600">Direct UPI payouts</p>
        </div>
      </motion.div>
    </div>
  );
}
