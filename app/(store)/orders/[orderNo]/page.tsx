'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Check,
  MapPin,
  CreditCard,
  RotateCcw,
  MessageCircle,
  Package,
} from 'lucide-react';
import {
  Breadcrumbs,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Skeleton,
  StatusPill,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { getOrderByNo } from '@/lib/fakeApi';
import { PRODUCTS } from '@/data/products';
import { useCartStore } from '@/stores/useCartStore';
import { formatINR } from '@/lib/format';
import { toast } from 'sonner';

export default function OrderDetailPage() {
  const params = useParams<{ orderNo: string }>();
  const router = useRouter();
  const orderNo = params?.orderNo ?? 'ANX1024';
  const addItem = useCartStore((s) => s.addItem);

  const { data: order, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['order', orderNo],
    queryFn: () => getOrderByNo(orderNo),
  });

  const handleReorder = () => {
    if (!order) return;
    order.items.forEach((item) => {
      const fullProduct = PRODUCTS.find((p) => p.id === item.productId);
      if (fullProduct) {
        addItem(fullProduct, item.quantity);
      }
    });
    toast.success('Items added back to your cart');
    router.push('/cart');
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-5">
        <Skeleton className="h-6 w-52" />
        <Skeleton className="h-44 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <ErrorState
          message={(error as Error)?.message}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          title="Order not found"
          description={`We couldn't find order #${orderNo}.`}
          actionLabel="Back to My Orders"
          onAction={() => router.push('/orders')}
        />
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'My Orders', href: '/orders' },
            { label: `Order #${order.orderNo}` },
          ]}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
                Order #{order.orderNo}
              </h1>
              <StatusPill status={order.status} />
            </div>
            <p className="text-sm text-ink-600">
              Placed on {order.date} • {order.itemCount} items • Total{' '}
              <strong className="text-ink-900">{formatINR(order.total)}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReorder}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Reorder
            </Button>
            <a
              href={`https://wa.me/919823456789?text=${encodeURIComponent(`Hi Agronexa Support, I need help with Order #${order.orderNo}`)}`}
              target="_blank"
              rel="noreferrer"
            >
              <Button
                variant="soft"
                size="sm"
                leftIcon={<MessageCircle className="w-4 h-4" />}
              >
                Need Help?
              </Button>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Vertical Animated Status Timeline */}
          <Card padding="lg" className="lg:col-span-5 space-y-4">
            <h2 className="text-base font-bold text-ink-900 flex items-center gap-2">
              <Package className="w-4 h-4 text-primary-700" /> Delivery Timeline
            </h2>
            <ol className="relative space-y-6 pl-2">
              {order.timeline.map((step, idx) => {
                const isLast = idx === order.timeline.length - 1;
                return (
                  <motion.li
                    key={step.label}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.08 }}
                    className="relative flex gap-4"
                  >
                    {!isLast && (
                      <span
                        className={`absolute left-3.5 top-7 bottom-[-24px] w-0.5 ${
                          step.completed ? 'bg-primary-500' : 'bg-border'
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center shrink-0 border-2 ${
                        step.completed
                          ? 'bg-primary-700 border-primary-700 text-white'
                          : 'bg-white border-border text-ink-400'
                      }`}
                    >
                      {step.completed ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-gray-300" />
                      )}
                    </span>
                    <div className="pb-1">
                      <p
                        className={`text-sm font-bold ${
                          step.completed ? 'text-ink-900' : 'text-ink-400'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-xs text-ink-400 mt-0.5">
                        {step.date ?? 'Pending'}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </Card>

          {/* Right Column: Items + Address + Payment */}
          <div className="lg:col-span-7 space-y-4">
            <Card padding="md" className="space-y-4">
              <h2 className="text-base font-bold text-ink-900">
                Items in this Order
              </h2>
              <div className="divide-y divide-border">
                {order.items.map((item) => (
                  <div
                    key={item.productId}
                    className="py-3 first:pt-0 last:pb-0 flex items-center gap-4"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      className="relative w-16 h-16 rounded-xl overflow-hidden bg-canvas border border-border shrink-0"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        className="text-sm font-bold text-ink-900 hover:text-primary-700"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-ink-600 mt-0.5">
                        Qty: {item.quantity} × {formatINR(item.price)}
                      </p>
                    </div>
                    <p className="text-sm font-extrabold text-primary-800">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-border space-y-1.5 text-sm">
                <div className="flex justify-between text-ink-600">
                  <span>Subtotal</span>
                  <span>{formatINR(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-ink-600">
                  <span>Delivery</span>
                  <span>
                    {order.deliveryFee === 0 ? 'FREE' : formatINR(order.deliveryFee)}
                  </span>
                </div>
                {order.gst > 0 && (
                  <div className="flex justify-between text-ink-600">
                    <span>GST</span>
                    <span>{formatINR(order.gst)}</span>
                  </div>
                )}
                {order.discount > 0 && (
                  <div className="flex justify-between text-primary-700">
                    <span>Discount</span>
                    <span>-{formatINR(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-extrabold text-base text-ink-900 pt-2 border-t border-border">
                  <span>Total</span>
                  <span className="text-primary-800">{formatINR(order.total)}</span>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card padding="md" className="space-y-2">
                <p className="text-xs font-bold uppercase text-ink-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-primary-700" /> Shipping
                  Address
                </p>
                <p className="text-sm font-medium text-ink-900 leading-relaxed">
                  {order.shippingAddress}
                </p>
                <p className="text-xs text-ink-600">{order.customerMobile}</p>
              </Card>

              <Card padding="md" className="space-y-2">
                <p className="text-xs font-bold uppercase text-ink-400 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-primary-700" /> Payment
                  Details
                </p>
                <p className="text-sm font-bold text-ink-900">
                  {order.paymentMethod === 'upi'
                    ? 'UPI / Online Payment'
                    : 'Cash on Delivery'}
                </p>
                <p className="text-xs text-ink-600">
                  Payment Status: <strong>{order.paymentStatus}</strong>
                </p>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
