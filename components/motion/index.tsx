'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import {
  easeOutExpo,
  fadeUpVariants,
  pageTransitionVariants,
  sheetVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from '@/lib/motion';
import { formatINR, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

export function FadeUp({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={fadeUpVariants}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className,
  staggerDelay = 0.06,
}: {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        ...staggerContainerVariants,
        visible: {
          opacity: 1,
          transition: { staggerChildren: staggerDelay, delayChildren: 0.03 },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      variants={reduced ? undefined : staggerItemVariants}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function CountUp({
  value,
  currency = false,
  prefix = '',
  suffix = '',
  duration = 850,
  className,
}: {
  value: number;
  currency?: boolean;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setDisplay(value);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const from = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration, reduced]);

  const formatted = currency ? formatINR(display) : formatNumber(display);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function PageTransition({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : 'initial'}
      animate="animate"
      exit="exit"
      variants={pageTransitionVariants}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScaleOnHover({
  children,
  scale = 1.02,
  lift = -3,
  className,
}: {
  children: React.ReactNode;
  scale?: number;
  lift?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      whileHover={reduced ? undefined : { scale, y: lift }}
      whileTap={reduced ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.18, ease: easeOutExpo }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SheetMotion({
  children,
  onClose,
  className,
}: {
  children: React.ReactNode;
  onClose: () => void;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      variants={reduced ? undefined : sheetVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.45 }}
      onDragEnd={(_, info) => {
        if (info.offset.y > 110 || info.velocity.y > 500) {
          onClose();
        }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ExpandCollapse({
  isOpen,
  children,
  className,
}: {
  isOpen: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={reduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={{ duration: 0.24, ease: easeOutExpo }}
          className={cn('overflow-hidden', className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function DrawLine({
  d,
  className,
  stroke = '#2E9E4F',
  strokeWidth = 2.5,
  viewBox = '0 0 600 40',
}: {
  d: string;
  className?: string;
  stroke?: string;
  strokeWidth?: number;
  viewBox?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <svg viewBox={viewBox} fill="none" className={className} aria-hidden="true">
      <motion.path
        d={d}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray="6 6"
        initial={reduced ? { opacity: 1 } : { opacity: 0, strokeDashoffset: 120 }}
        whileInView={{ opacity: 1, strokeDashoffset: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.9, ease: easeOutExpo }}
      />
    </svg>
  );
}

export function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'shimmer-bg animate-shimmer rounded-xl',
        className
      )}
      aria-hidden="true"
    />
  );
}
