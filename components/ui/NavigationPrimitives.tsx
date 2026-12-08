'use client';

import React from 'react';
import Link from 'next/link';
import { Check, ChevronRight, Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Avatar({
  name,
  size = 'md',
  className,
}: {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const sizes = {
    xs: 'w-7 h-7 text-xs',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-xl',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-primary-100 text-primary-800 font-bold select-none shrink-0 border border-primary-200',
        sizes[size],
        className
      )}
      aria-label={name}
    >
      {initials || 'A'}
    </span>
  );
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
}) {
  const h = size === 'sm' ? 'h-10' : 'h-11';
  const w = size === 'sm' ? 'w-10' : 'w-11';
  return (
    <div className="inline-flex items-center rounded-xl border border-border bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className={cn(
          h,
          w,
          'flex items-center justify-center text-ink-600 hover:bg-primary-50 disabled:opacity-40 transition-colors'
        )}
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span
        className={cn(
          'min-w-[36px] text-center text-sm font-bold text-ink-900 tabular-nums select-none'
        )}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={cn(
          h,
          w,
          'flex items-center justify-center text-ink-600 hover:bg-primary-50 disabled:opacity-40 transition-colors'
        )}
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function Breadcrumbs({
  items,
  className,
}: {
  items: { label: string; href?: string }[];
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center flex-wrap gap-1.5 text-sm', className)}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={item.label}>
            {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-ink-400" />}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="text-primary-700 hover:text-primary-800 font-medium transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className={cn(isLast ? 'text-ink-900 font-semibold' : 'text-ink-600')}>
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function ProgressBar({
  value,
  max = 100,
  tone = 'green',
  label,
  className,
}: {
  value: number;
  max?: number;
  tone?: 'green' | 'amber' | 'red';
  label?: string;
  className?: string;
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const barColors = {
    green: 'bg-primary-600',
    amber: 'bg-accent-orange',
    red: 'bg-danger',
  };
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <div className="flex justify-between text-xs font-medium text-ink-600 mb-1.5">
          <span>{label}</span>
          <span className="font-bold text-ink-900">{Math.round(pct)}%</span>
        </div>
      )}
      <div className="h-2.5 w-full rounded-full bg-primary-100 overflow-hidden">
        <div
          style={{ width: `${pct}%` }}
          className={cn(
            'h-full rounded-full transition-all duration-500',
            barColors[tone]
          )}
        />
      </div>
    </div>
  );
}

export function Stepper({
  steps,
  currentStep,
}: {
  steps: string[];
  currentStep: number;
}) {
  return (
    <ol className="flex items-center w-full">
      {steps.map((step, idx) => {
        const done = idx < currentStep;
        const active = idx === currentStep;
        return (
          <li
            key={step}
            className={cn('flex items-center', idx < steps.length - 1 && 'flex-1')}
          >
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center border transition-colors',
                  done
                    ? 'bg-primary-700 border-primary-700 text-white'
                    : active
                    ? 'bg-primary-50 border-primary-700 text-primary-800'
                    : 'bg-white border-border text-ink-400'
                )}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </span>
              <span
                className={cn(
                  'text-xs font-semibold hidden sm:inline',
                  done || active ? 'text-ink-900' : 'text-ink-400'
                )}
              >
                {step}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div
                className={cn(
                  'flex-1 h-0.5 mx-2 rounded-full',
                  done ? 'bg-primary-600' : 'bg-border'
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
