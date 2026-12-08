'use client';

import React from 'react';
import { Search, X, AlertTriangle, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';
import { EmptyBoxIllustration } from './Illustrations';
import { Shimmer } from '@/components/motion';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => React.ReactNode;
  mobileHidden?: boolean;
}

export function Table<T extends { id: string }>({
  columns,
  data,
  onRowClick,
  emptyMessage = 'No records found',
  className,
}: {
  columns: TableColumn<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  className?: string;
}) {
  if (!data.length) {
    return (
      <div className="py-10 text-center text-sm text-ink-400">{emptyMessage}</div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border text-xs font-semibold uppercase tracking-wide text-ink-400">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'py-3 px-4',
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center'
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/80 text-sm">
            {data.map((row) => (
              <tr
                key={row.id}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  'transition-colors',
                  onRowClick
                    ? 'cursor-pointer hover:bg-primary-50/50'
                    : 'hover:bg-canvas/60'
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'py-3.5 px-4 text-ink-900',
                      col.align === 'right' && 'text-right',
                      col.align === 'center' && 'text-center'
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {data.map((row) => (
          <div
            key={row.id}
            onClick={() => onRowClick?.(row)}
            className={cn(
              'rounded-xl border border-border bg-white p-3.5 space-y-2',
              onRowClick && 'active:bg-primary-50/60 cursor-pointer'
            )}
          >
            {columns
              .filter((c) => !c.mobileHidden)
              .map((col) => (
                <div
                  key={col.key}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-xs font-medium text-ink-400">
                    {col.header}
                  </span>
                  <div className="text-right font-medium text-ink-900">
                    {col.render(row)}
                  </div>
                </div>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  className,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div
      className={cn('flex items-center justify-between gap-3 pt-4', className)}
      aria-label="Pagination"
    >
      <p className="text-xs text-ink-400">
        Page <span className="font-semibold text-ink-900">{page}</span> of{' '}
        <span className="font-semibold text-ink-900">{totalPages}</span>
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
          className="h-9 w-9 rounded-xl border border-border bg-white flex items-center justify-center text-ink-600 hover:bg-primary-50 disabled:opacity-40"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={cn(
              'h-9 min-w-[36px] px-2.5 rounded-xl text-sm font-semibold transition-colors',
              p === page
                ? 'bg-primary-700 text-white'
                : 'border border-border bg-white text-ink-600 hover:bg-primary-50'
            )}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
          className="h-9 w-9 rounded-xl border border-border bg-white flex items-center justify-center text-ink-600 hover:bg-primary-50 disabled:opacity-40"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn('relative flex items-center', className)}>
      <Search className="w-4 h-4 text-ink-400 absolute left-3.5 pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 rounded-xl border border-border bg-white pl-10 pr-9 text-sm text-ink-900 placeholder:text-ink-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 p-1 text-ink-400 hover:text-ink-900"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <Shimmer className={cn('h-4 w-full', className)} />;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  className,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 px-6 bg-white rounded-2xl border border-border',
        className
      )}
    >
      <EmptyBoxIllustration className="w-24 h-24 mb-3" />
      <h3 className="text-base font-bold text-ink-900">{title}</h3>
      <p className="text-sm text-ink-600 mt-1 max-w-sm">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} size="sm" className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  message = 'Something went wrong while loading data.',
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 bg-white rounded-2xl border border-red-200">
      <div className="w-12 h-12 rounded-full bg-red-50 text-danger flex items-center justify-center mb-3">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-ink-900">Connection hiccup</h3>
      <p className="text-sm text-ink-600 mt-1 max-w-md">{message}</p>
      <Button
        variant="primary"
        size="sm"
        onClick={onRetry}
        leftIcon={<RefreshCw className="w-4 h-4" />}
        className="mt-5"
      >
        Try Again
      </Button>
    </div>
  );
}
