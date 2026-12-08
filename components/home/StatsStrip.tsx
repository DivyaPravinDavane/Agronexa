'use client';

import React from 'react';
import { Users, ShoppingBag, IndianRupee, MapPin } from 'lucide-react';
import { CountUp } from '@/components/motion';

const STATS = [
  { label: 'Active Agents', value: 1248, suffix: '+', icon: Users },
  { label: 'Orders Delivered', value: 5230, suffix: '+', icon: ShoppingBag },
  { label: 'Earned by Agents', value: 245000, currency: true, icon: IndianRupee },
  { label: 'Rural Pin Codes', value: 18000, suffix: '+', icon: MapPin },
];

export function StatsStrip() {
  return (
    <section aria-label="Platform highlights" className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
      {STATS.map((st) => {
        const Icon = st.icon;
        return (
          <div
            key={st.label}
            className="rounded-2xl bg-white border border-border p-4 shadow-soft flex items-center gap-3 min-w-0"
          >
            <span className="w-10 h-10 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-extrabold text-primary-900 tabular-nums truncate">
                <CountUp
                  value={st.value}
                  currency={st.currency}
                  suffix={st.suffix}
                />
              </p>
              <p className="text-xs font-medium text-ink-600 truncate">
                {st.label}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
