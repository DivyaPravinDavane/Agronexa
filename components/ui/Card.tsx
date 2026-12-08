'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { CountUp } from '@/components/motion';

export function Card({
  children,
  className,
  padding = 'md',
  hover = false,
}: {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
}) {
  const pads = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };
  return (
    <div
      className={cn(
        'bg-surface border border-border rounded-2xl shadow-soft',
        pads[padding],
        hover && 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-lg hover:border-primary-200',
        className
      )}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  currency = false,
  icon,
  tone = 'green',
  sublabel,
  className,
}: {
  label: string;
  value: number;
  currency?: boolean;
  icon: React.ReactNode;
  tone?: 'green' | 'orange' | 'blue';
  sublabel?: string;
  className?: string;
}) {
  const toneStyles = {
    green: {
      iconBg: 'bg-primary-100/80 text-primary-700',
      valueText: 'text-primary-800',
    },
    orange: {
      iconBg: 'bg-primary-100/80 text-primary-700',
      valueText: 'text-accent-orange',
    },
    blue: {
      iconBg: 'bg-blue-50 text-info',
      valueText: 'text-ink-900',
    },
  };

  return (
    <Card
      padding="md"
      hover
      className={cn('flex items-center gap-3 sm:gap-4 min-w-0', className)}
    >
      <div
        className={cn(
          'w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0',
          toneStyles[tone].iconBg
        )}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] sm:text-sm font-medium text-ink-600 truncate">
          {label}
        </p>
        <p
          className={cn(
            'text-lg sm:text-2xl font-bold tracking-tight mt-0.5 tabular-nums truncate',
            toneStyles[tone].valueText
          )}
        >
          <CountUp value={value} currency={currency} />
        </p>
        {sublabel && (
          <p className="text-[11px] text-ink-400 mt-0.5 truncate">{sublabel}</p>
        )}
      </div>
    </Card>
  );
}
