'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ChevronRight } from 'lucide-react';
import {
  Card,
  EmptyState,
  ErrorState,
  Skeleton,
  StatusPill,
  Tabs,
} from '@/components/ui';
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from '@/components/motion';
import { getOrders } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';

export default function OrdersPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState('All');

  const { data: orders = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['orders', statusFilter],
    queryFn: () => getOrders(statusFilter),
  });

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
              My Orders
            </h1>
            <p className="text-sm text-ink-600 mt-0.5">
              Track shipments, invoices, and reorder farm supplies quickly
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary-700 hover:underline"
          >
            Shop More Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <Tabs
          layoutId="ordersFilterTab"
          activeId={statusFilter}
          onChange={setStatusFilter}
          items={[
            { id: 'All', label: 'All Orders' },
            { id: 'Delivered', label: 'Delivered' },
            { id: 'Shipped', label: 'Shipped' },
            { id: 'Processing', label: 'Processing' },
            { id: 'Cancelled', label: 'Cancelled' },
          ]}
        />

        {isError ? (
          <ErrorState
            message={(error as Error)?.message}
            onRetry={() => refetch()}
          />
        ) : isLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders in this status"
            description="Orders you place will show up here with live tracking updates."
            actionLabel="Explore Catalog"
            onAction={() => router.push('/products')}
          />
        ) : (
          <StaggerContainer className="space-y-3">
            {orders.map((order) => (
              <StaggerItem key={order.id}>
                <Link href={`/orders/${order.orderNo}`}>
                  <Card
                    padding="md"
                    hover
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-canvas border border-border shrink-0">
                        <Image
                          src={order.items[0]?.image ?? '/images/products/organic-fertilizer.svg'}
                          alt={order.items[0]?.name ?? order.orderNo}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-base font-bold text-ink-900">
                          Order #{order.orderNo}
                        </p>
                        <p className="text-sm text-ink-600 mt-0.5">
                          <span className="font-bold text-ink-900">
                            {formatINR(order.total)}
                          </span>{' '}
                          • {order.itemCount}{' '}
                          {order.itemCount === 1 ? 'item' : 'items'}
                        </p>
                        <p className="text-xs text-ink-400 truncate mt-0.5">
                          {order.items.map((i) => i.name).join(', ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-0 border-border">
                      <span className="text-xs sm:text-sm font-medium text-ink-600">
                        {order.date}
                      </span>
                      <StatusPill status={order.status} />
                      <ChevronRight className="w-5 h-5 text-ink-400 shrink-0" />
                    </div>
                  </Card>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
    </PageTransition>
  );
}
