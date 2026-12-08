'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Package } from 'lucide-react';
import {
  Badge,
  Card,
  Drawer,
  ErrorState,
  SearchBar,
  Select,
  Skeleton,
  StatusPill,
  Table,
  type TableColumn,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { getOrders, updateAdminOrderStatus } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import type { Order, OrderStatus } from '@/types';
import { toast } from 'sonner';

const STATUS_OPTIONS: { label: string; value: OrderStatus }[] = [
  { label: 'Placed', value: 'Placed' },
  { label: 'Processing', value: 'Processing' },
  { label: 'Shipped', value: 'Shipped' },
  { label: 'Delivered', value: 'Delivered' },
  { label: 'Cancelled', value: 'Cancelled' },
];

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { data: orders = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => getOrders('All'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      updateAdminOrderStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      if (selectedOrder?.id === updated.id) setSelectedOrder(updated);
      toast.success(
        updated.status === 'Delivered'
          ? `Order #${updated.orderNo} marked Delivered (commission trigger fired)`
          : `Order #${updated.orderNo} updated to ${updated.status}`
      );
    },
  });

  const filtered = orders.filter(
    (o) =>
      o.orderNo.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase())
  );

  const columns: TableColumn<Order>[] = [
    {
      key: 'orderNo',
      header: 'Order #',
      render: (r) => (
        <div>
          <p className="font-bold text-ink-900">#{r.orderNo}</p>
          <p className="text-xs text-ink-400">{r.date}</p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (r) => (
        <div>
          <p className="font-semibold text-ink-900">{r.customerName}</p>
          <p className="text-xs text-ink-400">{r.itemCount} items</p>
        </div>
      ),
    },
    {
      key: 'agent',
      header: 'Ref Agent',
      render: (r) =>
        r.agentCode ? (
          <Badge variant="green">{r.agentCode}</Badge>
        ) : (
          <span className="text-xs text-ink-400">Direct</span>
        ),
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (r) => (
        <span className="font-extrabold text-primary-800">
          {formatINR(r.total)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status (Inline Edit)',
      align: 'right',
      render: (r) => (
        <div className="w-36 ml-auto" onClick={(e) => e.stopPropagation()}>
          <Select
            aria-label={`Order ${r.orderNo} status`}
            value={r.status}
            onChange={(e) =>
              statusMutation.mutate({
                id: r.id,
                status: e.target.value as OrderStatus,
              })
            }
            options={STATUS_OPTIONS}
          />
        </div>
      ),
    },
  ];

  if (isError) {
    return (
      <ErrorState
        message={(error as Error)?.message}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
            Manage Orders
          </h1>
          <p className="text-sm text-ink-600 mt-0.5">
            Update fulfillment statuses — marking an order Delivered triggers the multi-level commission engine
          </p>
        </div>

        <Card padding="md" className="space-y-4">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search order #ANX or customer name..."
            className="max-w-sm"
          />

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : (
            <Table
              columns={columns}
              data={filtered}
              onRowClick={(row) => setSelectedOrder(row)}
            />
          )}
        </Card>
      </div>

      <Drawer
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={
          <span className="inline-flex items-center gap-2">
            <Package className="w-5 h-5 text-primary-700" /> Order #
            {selectedOrder?.orderNo}
          </span>
        }
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink-600">
                Placed {selectedOrder.date}
              </span>
              <StatusPill status={selectedOrder.status} />
            </div>

            <div className="rounded-xl bg-canvas border border-border p-3.5 text-sm space-y-1">
              <p className="font-bold text-ink-900">
                {selectedOrder.customerName}
              </p>
              <p className="text-xs text-ink-600">
                {selectedOrder.shippingAddress}
              </p>
              <p className="text-xs text-ink-400">
                {selectedOrder.customerMobile} •{' '}
                {selectedOrder.paymentMethod.toUpperCase()} (
                {selectedOrder.paymentStatus})
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase text-ink-400">
                Order Items
              </p>
              {selectedOrder.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex justify-between text-sm py-2 border-b border-border/70"
                >
                  <span>
                    {item.name}{' '}
                    <span className="text-ink-400">× {item.quantity}</span>
                  </span>
                  <span className="font-bold">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between text-base font-extrabold text-primary-900 pt-2">
                <span>Total</span>
                <span>{formatINR(selectedOrder.total)}</span>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </PageTransition>
  );
}
