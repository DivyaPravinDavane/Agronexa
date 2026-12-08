'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export type StatusVariant =
  | 'Delivered'
  | 'Shipped'
  | 'Processing'
  | 'Placed'
  | 'Cancelled'
  | 'Pending'
  | 'Approved'
  | 'Paid'
  | 'Rejected'
  | 'Credited'
  | 'Reversed'
  | 'On Hold'
  | 'Active'
  | 'Suspended';

const statusMap: Record<StatusVariant, string> = {
  Delivered: 'bg-primary-100 text-primary-800 border-primary-200',
  Paid: 'bg-primary-100 text-primary-800 border-primary-200',
  Credited: 'bg-primary-100 text-primary-800 border-primary-200',
  Active: 'bg-primary-100 text-primary-800 border-primary-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Shipped: 'bg-blue-50 text-info border-blue-200',
  Placed: 'bg-blue-50 text-info border-blue-200',
  Processing: 'bg-accent-amber-50 text-amber-700 border-amber-200',
  Pending: 'bg-accent-amber-50 text-amber-700 border-amber-200',
  'On Hold': 'bg-accent-amber-50 text-amber-700 border-amber-200',
  Cancelled: 'bg-red-50 text-danger border-red-200',
  Rejected: 'bg-red-50 text-danger border-red-200',
  Reversed: 'bg-red-50 text-danger border-red-200',
  Suspended: 'bg-red-50 text-danger border-red-200',
};

export function StatusPill({
  status,
  className,
}: {
  status: StatusVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        statusMap[status] ?? 'bg-gray-100 text-ink-600 border-gray-200',
        className
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full',
          status === 'Delivered' ||
            status === 'Paid' ||
            status === 'Credited' ||
            status === 'Active' ||
            status === 'Approved'
            ? 'bg-success'
            : status === 'Shipped' || status === 'Placed'
            ? 'bg-info'
            : status === 'Pending' ||
              status === 'Processing' ||
              status === 'On Hold'
            ? 'bg-accent-orange'
            : 'bg-danger'
        )}
      />
      {status}
    </span>
  );
}

export function Badge({
  children,
  variant = 'green',
  className,
}: {
  children: React.ReactNode;
  variant?: 'green' | 'solid' | 'amber' | 'red' | 'blue' | 'neutral';
  className?: string;
}) {
  const styles = {
    green: 'bg-primary-50 text-primary-800 border-primary-200',
    solid: 'bg-primary-700 text-white border-primary-700',
    amber: 'bg-accent-amber-50 text-amber-800 border-amber-200',
    red: 'bg-red-50 text-danger border-red-200',
    blue: 'bg-blue-50 text-info border-blue-200',
    neutral: 'bg-gray-100 text-ink-600 border-gray-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
