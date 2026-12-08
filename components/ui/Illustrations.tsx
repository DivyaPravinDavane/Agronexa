'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export function AgriNexxaLogo({
  variant = 'light',
  className,
  hideWordmarkBelow340 = false,
}: {
  variant?: 'light' | 'dark';
  className?: string;
  hideWordmarkBelow340?: boolean;
}) {
  const isDark = variant === 'dark';
  return (
    <span className={cn('inline-flex items-center gap-2 select-none', className)}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M19.5 32C11.5 29 7 21.5 7 12.5C15 12.5 21 17 21.5 24.5"
          fill={isDark ? '#8FCE9C' : '#55B36A'}
        />
        <path
          d="M20.5 32C29.5 29.5 34.5 20.5 34.5 9.5C25 10.5 18.5 16.5 18.5 26"
          fill={isDark ? '#FFFFFF' : '#1B7A38'}
        />
        <path
          d="M20 33V17"
          stroke={isDark ? '#0F4A24' : '#EBF7EC'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={cn(
          'text-[19px] sm:text-[21px] font-extrabold tracking-tight leading-none',
          isDark ? 'text-white' : 'text-primary-800',
          hideWordmarkBelow340 && 'hidden min-[340px]:inline'
        )}
      >
        Agronexa
      </span>
    </span>
  );
}

export function LeafWatermark({
  className,
  dark = false,
}: {
  className?: string;
  dark?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 260 220"
      fill="none"
      aria-hidden="true"
      className={cn(
        'pointer-events-none select-none',
        dark ? 'text-primary-300/10' : 'text-primary-500/[0.08]',
        className
      )}
    >
      <path
        d="M235 205C185 180 155 125 165 55C210 75 245 125 235 205Z"
        fill="currentColor"
      />
      <path
        d="M210 210C140 205 85 165 65 95C130 95 185 135 210 210Z"
        fill="currentColor"
        opacity="0.7"
      />
      <path
        d="M170 215C110 218 55 192 18 145C78 135 135 165 170 215Z"
        fill="currentColor"
        opacity="0.45"
      />
    </svg>
  );
}

export function RollingHillsIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 84"
      fill="none"
      aria-hidden="true"
      className={cn('w-full h-auto', className)}
      preserveAspectRatio="none"
    >
      <path
        d="M0 44C38 22 86 24 132 44C166 58 196 52 220 38V84H0V44Z"
        fill="#BCE3C3"
        opacity="0.75"
      />
      <path
        d="M0 58C45 40 96 46 146 60C178 68 202 62 220 54V84H0V58Z"
        fill="#8FCE9C"
        opacity="0.8"
      />
      <path
        d="M0 70C55 56 120 64 220 68V84H0V70Z"
        fill="#55B36A"
        opacity="0.65"
      />
    </svg>
  );
}

export function HeroSeedlingIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 460 360"
      fill="none"
      aria-label="Sprouting green seedling in fertile soil"
      className={cn('w-full h-auto drop-shadow-sm', className)}
    >
      <defs>
        <radialGradient id="sunGlow" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#DDF1E0" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#DDF1E0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="soilGrad" x1="230" y1="220" x2="230" y2="355" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C4D2B" />
          <stop offset="55%" stopColor="#523018" />
          <stop offset="100%" stopColor="#341D0D" />
        </linearGradient>
        <linearGradient id="leafMain" x1="150" y1="50" x2="360" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#84CC16" />
          <stop offset="55%" stopColor="#2E9E4F" />
          <stop offset="100%" stopColor="#166330" />
        </linearGradient>
        <linearGradient id="leafLight" x1="110" y1="90" x2="245" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A3E635" />
          <stop offset="100%" stopColor="#22C55E" />
        </linearGradient>
      </defs>

      <circle cx="255" cy="150" r="145" fill="url(#sunGlow)" />
      {/* Floating soft leaves in background */}
      <path
        d="M55 95C90 65 135 65 152 102C112 118 76 118 55 95Z"
        fill="#BCE3C3"
        opacity="0.55"
      />
      <path
        d="M365 75C392 48 426 52 436 82C404 94 378 94 365 75Z"
        fill="#8FCE9C"
        opacity="0.45"
      />

      {/* Rich soil mound */}
      <path
        d="M32 340C85 268 158 228 242 228C326 228 395 272 442 340C448 349 442 356 432 356H42C32 356 26 349 32 340Z"
        fill="url(#soilGrad)"
      />
      {/* Soil granules */}
      <circle cx="145" cy="300" r="9" fill="#6B3F20" />
      <circle cx="195" cy="285" r="7" fill="#8C5932" />
      <circle cx="295" cy="296" r="10" fill="#633A1D" />
      <circle cx="342" cy="316" r="8" fill="#7D4C29" />
      <circle cx="242" cy="322" r="11" fill="#462814" />

      {/* Main Stem */}
      <path
        d="M242 250C240 205 242 162 248 118"
        stroke="#2E9E4F"
        strokeWidth="12"
        strokeLinecap="round"
      />
      {/* Left leaf */}
      <path
        d="M242 152C175 156 122 118 114 68C178 58 232 95 242 152Z"
        fill="url(#leafLight)"
      />
      <path
        d="M236 146C194 128 160 105 132 80"
        stroke="#ECFCCB"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Right larger leaf */}
      <path
        d="M247 148C262 84 320 40 392 48C375 112 316 154 247 148Z"
        fill="url(#leafMain)"
      />
      <path
        d="M254 142C294 114 334 86 372 60"
        stroke="#DDF1E0"
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.75"
      />
      {/* Small center sprout leaf */}
      <path
        d="M246 122C236 92 252 62 276 50C284 78 272 108 246 122Z"
        fill="#4ADE80"
      />
      {/* Water dewdrop */}
      <circle cx="318" cy="82" r="6" fill="#FFFFFF" opacity="0.85" />
      <circle cx="176" cy="96" r="4.5" fill="#FFFFFF" opacity="0.75" />
    </svg>
  );
}

export function CategoryIconSvg({
  slug,
  className = 'w-7 h-7',
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case 'seeds':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 26V14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M16 16C11 16 8 12.5 8 8C12.5 8 16 11 16 16Z" fill="currentColor" opacity="0.85" />
          <path d="M16 14C21 14 24 10.5 24 6C19.5 6 16 9 16 14Z" fill="currentColor" />
          <ellipse cx="16" cy="26" rx="7" ry="2.2" fill="currentColor" opacity="0.25" />
        </svg>
      );
    case 'fertilizers':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M11 8H21L24 25C24 26.7 22.7 28 21 28H11C9.3 28 8 26.7 8 25L11 8Z"
            stroke="currentColor"
            strokeWidth="2.2"
            fill="currentColor"
            fillOpacity="0.15"
          />
          <path d="M12 5H20L19 8H13L12 5Z" fill="currentColor" />
          <path d="M16 21C14 19 14 15.5 16 13.5C18 15.5 18 19 16 21Z" fill="currentColor" />
        </svg>
      );
    case 'pesticides':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect
            x="10"
            y="12"
            width="12"
            height="15"
            rx="3"
            stroke="currentColor"
            strokeWidth="2.2"
            fill="currentColor"
            fillOpacity="0.15"
          />
          <path d="M14 12V8H20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="8" r="1.4" fill="currentColor" />
          <circle cx="26.5" cy="11" r="1.2" fill="currentColor" />
          <path d="M16 22C14.3 20.5 14.3 18 16 16.5C17.7 18 17.7 20.5 16 22Z" fill="currentColor" />
        </svg>
      );
    case 'tools':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M8 24L18 14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          <path
            d="M18 14L22 6L26 10L18 14Z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M11 11L21 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 6C16 6 9 14.2 9 19.5C9 23.4 12.1 26.5 16 26.5C19.9 26.5 23 23.4 23 19.5C23 14.2 16 6 16 6Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path d="M13 20C13 21.7 14.3 23 16 23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

export function EmptyBoxIllustration({ className = 'w-28 h-28' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <circle cx="60" cy="62" r="46" fill="#F0F9F1" />
      <rect x="30" y="42" width="60" height="46" rx="10" fill="#FFFFFF" stroke="#BCE3C3" strokeWidth="2.5" />
      <path d="M30 56H90" stroke="#DDF1E0" strokeWidth="2.5" />
      <path d="M60 40C53 34 52 24 60 19C68 24 67 34 60 40Z" fill="#2E9E4F" />
      <path d="M48 70H72" stroke="#8FCE9C" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
