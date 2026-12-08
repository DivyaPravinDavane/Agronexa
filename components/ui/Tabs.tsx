'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

export function Tabs({
  items,
  activeId,
  onChange,
  variant = 'pill',
  layoutId = 'activeTab',
  className,
}: {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: 'pill' | 'underline';
  layoutId?: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full',
        variant === 'pill'
          ? 'p-1 rounded-xl bg-primary-50/90 border border-primary-100'
          : 'border-b border-border w-full gap-4',
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              'relative inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
              variant === 'pill'
                ? cn(
                    'px-4 py-2 rounded-lg',
                    isActive ? 'text-white' : 'text-ink-600 hover:text-primary-800'
                  )
                : cn(
                    'px-1 py-3',
                    isActive
                      ? 'text-primary-700'
                      : 'text-ink-600 hover:text-ink-900'
                  )
            )}
          >
            {isActive && variant === 'pill' && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-primary-700 shadow-sm"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {item.icon}
              {item.label}
              {item.count !== undefined && (
                <span
                  className={cn(
                    'text-[11px] px-1.5 py-0.5 rounded-full font-bold',
                    isActive && variant === 'pill'
                      ? 'bg-white/20 text-white'
                      : 'bg-primary-100 text-primary-800'
                  )}
                >
                  {item.count}
                </span>
              )}
            </span>
            {isActive && variant === 'underline' && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-700 rounded-full"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
