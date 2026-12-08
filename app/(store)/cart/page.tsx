'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  ArrowRight,
  Trash2,
  MapPin,
  Tag,
  CheckCircle2,
  Package,
  X,
} from 'lucide-react';
import {
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  QuantityStepper,
  RadioCard,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { useCartStore } from '@/stores/useCartStore';
import { getAddresses, placeOrder, saveAddress } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import type { Order, PaymentMethod } from '@/types';
import { toast } from 'sonner';

const addressSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  mobile: z.string().min(10, 'Enter a valid 10-digit mobile number'),
  line1: z.string().min(5, 'House / Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
});

type AddressForm = z.infer<typeof addressSchema>;

export default function CartCheckoutPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const couponDiscount = useCartStore((s) => s.couponDiscount);
  const deliveryOption = useCartStore((s) => s.deliveryOption);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const restoreItem = useCartStore((s) => s.restoreItem);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const clearCoupon = useCartStore((s) => s.clearCoupon);
  const setDeliveryOption = useCartStore((s) => s.setDeliveryOption);
  const clearCart = useCartStore((s) => s.clearCart);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [couponInput, setCouponInput] = useState('');
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: getAddresses,
  });

  const activeAddress = addresses.find((a) => a.isDefault) ?? addresses[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      name: 'Divya Davane',
      mobile: '+91 98234 56789',
      line1: 'Flat 402, Green Valley Residency, Kothrud',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001',
    },
  });

  const saveAddressMutation = useMutation({
    mutationFn: (data: AddressForm) =>
      saveAddress({ ...data, id: activeAddress?.id, isDefault: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setAddressModalOpen(false);
      toast.success('Shipping address updated');
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: placeOrder,
    onSuccess: (created) => {
      clearCart();
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setPlacedOrder(created);
      toast.success(`Order #${created.orderNo} placed successfully!`);
    },
  });

  const totalItemCount = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = deliveryOption === 'express' ? 99 : 0;
  const gst = Math.round(subtotal * 0.05);
  const grandTotal = Math.max(0, subtotal + deliveryFee + gst - couponDiscount);

  const handleRemove = (productId: string) => {
    const removed = removeItem(productId);
    if (removed) {
      toast(`${removed.name} removed from cart`, {
        action: {
          label: 'Undo',
          onClick: () => restoreItem(removed),
        },
      });
    }
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    if (res.ok) {
      toast.success(res.message);
      setCouponInput('');
    } else {
      toast.error(res.message);
    }
  };

  const handleCheckout = () => {
    if (!items.length) return;
    const addrText = activeAddress
      ? `${activeAddress.name}, ${activeAddress.city}, ${activeAddress.state} – ${activeAddress.pincode}`
      : 'Divya Davane, Pune, Maharashtra – 411001';

    checkoutMutation.mutate({
      customerName: activeAddress?.name ?? 'Divya Davane',
      customerMobile: activeAddress?.mobile ?? '+91 98234 56789',
      status: 'Placed',
      items: items.map((i) => ({
        productId: i.productId,
        slug: i.slug,
        name: i.name,
        image: i.image,
        price: i.price,
        quantity: i.quantity,
      })),
      itemCount: totalItemCount,
      subtotal,
      deliveryFee,
      gst,
      discount: couponDiscount,
      total: grandTotal,
      paymentMethod,
      paymentStatus: paymentMethod === 'upi' ? 'Paid' : 'Pending',
      shippingAddress: addrText,
      agentCode: 'DIVYA1023',
    });
  };

  // Full-screen leaf confetti checkout success state
  if (placedOrder) {
    return (
      <PageTransition>
        <div className="max-w-2xl mx-auto px-4 py-12 text-center relative overflow-hidden">
          <div className="pointer-events-none flex justify-center gap-3 mb-4">
            {[...Array(10)].map((_, i) => (
              <motion.span
                key={i}
                initial={{ y: -40, opacity: 0, rotate: -30 }}
                animate={{
                  y: [0, 12, 0],
                  opacity: [0, 1, 1],
                  rotate: [0, i % 2 === 0 ? 22 : -22, 0],
                }}
                transition={{ duration: 1.1, delay: i * 0.06 }}
                className="text-2xl select-none"
              >
                {i % 3 === 0 ? '🌿' : i % 3 === 1 ? '🍃' : '🌱'}
              </motion.span>
            ))}
          </div>

          <Card padding="lg" className="space-y-5">
            <div className="w-16 h-16 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
                Order Confirmed!
              </h1>
              <p className="text-sm text-ink-600 mt-1">
                Thank you for shopping with Agronexa. Your farm inputs are
                being packed.
              </p>
            </div>
            <div className="rounded-2xl bg-primary-50 border border-primary-200 p-4 inline-block min-w-[260px]">
              <p className="text-xs font-semibold text-primary-700 uppercase">
                Order Number
              </p>
              <p className="text-xl font-extrabold text-primary-900 mt-0.5">
                #{placedOrder.orderNo}
              </p>
              <p className="text-xs text-ink-600 mt-1">
                Total Paid: <strong>{formatINR(placedOrder.total)}</strong> •{' '}
                {placedOrder.itemCount} items
              </p>
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <Link href={`/orders/${placedOrder.orderNo}`}>
                <Button leftIcon={<Package className="w-4 h-4" />}>
                  Track Order
                </Button>
              </Link>
              <Link href="/products">
                <Button variant="outline">Continue Shopping</Button>
              </Link>
            </div>
          </Card>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-28 md:pb-10 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
            Cart &amp; Checkout
          </h1>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Shopping
          </Link>
        </div>

        {items.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            description="Add organic fertilizers, hybrid seeds, or farm tools to get started."
            actionLabel="Browse Products"
            onAction={() => router.push('/products')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Cart Items + Coupon */}
            <div className="lg:col-span-7 space-y-4">
              <Card padding="md" className="space-y-4">
                <h2 className="text-base font-bold text-ink-900">
                  Your Cart ({totalItemCount}{' '}
                  {totalItemCount === 1 ? 'item' : 'items'})
                </h2>

                <div className="divide-y divide-border">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.div
                        key={item.productId}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, x: -30, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="py-4 first:pt-1 last:pb-1 flex items-center gap-4"
                      >
                        <Link
                          href={`/products/${item.slug}`}
                          className="relative w-20 h-20 rounded-xl overflow-hidden bg-canvas border border-border shrink-0"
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
                            className="text-sm sm:text-base font-bold text-ink-900 hover:text-primary-700 line-clamp-1"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-ink-400">{item.unit}</p>
                          <p className="text-sm font-extrabold text-primary-800 mt-1">
                            {formatINR(item.price)}
                          </p>
                          <div className="flex items-center justify-between gap-2 mt-2.5">
                            <QuantityStepper
                              size="sm"
                              value={item.quantity}
                              onChange={(q) => updateQuantity(item.productId, q)}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemove(item.productId)}
                              aria-label={`Remove ${item.name}`}
                              className="p-2 rounded-lg text-ink-400 hover:bg-red-50 hover:text-danger transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </Card>

              {/* Coupon Card */}
              <Card padding="md" className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-ink-900">
                  <Tag className="w-4 h-4 text-primary-700" /> Apply Coupon Code
                </div>
                {couponCode ? (
                  <div className="flex items-center justify-between rounded-xl bg-primary-50 border border-primary-200 px-3.5 py-2.5 text-sm">
                    <span className="font-semibold text-primary-800">
                      {couponCode} applied (Save {formatINR(couponDiscount)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        clearCoupon();
                        toast.info('Coupon removed');
                      }}
                      aria-label="Remove coupon"
                      className="text-primary-700 hover:text-danger"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <Input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Try KISAN10 or AGRI100"
                    />
                    <Button type="submit" variant="soft">
                      Apply
                    </Button>
                  </form>
                )}
              </Card>
            </div>

            {/* RIGHT COLUMN: Address, Delivery, Payment, Summary */}
            <div className="lg:col-span-5 space-y-4">
              {/* Shipping Address */}
              <Card padding="md" className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-ink-900 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-primary-700" /> Shipping Address
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      if (activeAddress) {
                        reset({
                          name: activeAddress.name,
                          mobile: activeAddress.mobile,
                          line1: activeAddress.line1,
                          city: activeAddress.city,
                          state: activeAddress.state,
                          pincode: activeAddress.pincode,
                        });
                      }
                      setAddressModalOpen(true);
                    }}
                    className="text-xs font-bold text-primary-700 hover:underline"
                  >
                    Edit
                  </button>
                </div>
                {activeAddress ? (
                  <div className="text-sm text-ink-600 leading-relaxed">
                    <p className="font-semibold text-ink-900">
                      {activeAddress.name}
                    </p>
                    <p>{activeAddress.line1}</p>
                    <p>
                      {activeAddress.city}, {activeAddress.state} –{' '}
                      {activeAddress.pincode}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-ink-600">
                    Divya Davane • Pune, Maharashtra – 411001
                  </p>
                )}
              </Card>

              {/* Delivery Options */}
              <Card padding="md" className="space-y-3">
                <h2 className="text-sm font-bold text-ink-900">
                  Delivery Options
                </h2>
                <div className="space-y-2.5">
                  <RadioCard
                    selected={deliveryOption === 'standard'}
                    onSelect={() => setDeliveryOption('standard')}
                    title="Standard Delivery (3–5 days)"
                    rightContent={
                      <span className="text-sm font-bold text-primary-700">
                        ₹0
                      </span>
                    }
                  />
                  <RadioCard
                    selected={deliveryOption === 'express'}
                    onSelect={() => setDeliveryOption('express')}
                    title="Express Delivery (1–2 days)"
                    rightContent={
                      <span className="text-sm font-bold text-ink-900">₹99</span>
                    }
                  />
                </div>
              </Card>

              {/* Payment Method */}
              <Card padding="md" className="space-y-3">
                <h2 className="text-sm font-bold text-ink-900">
                  Payment Method
                </h2>
                <div className="space-y-2.5">
                  <RadioCard
                    selected={paymentMethod === 'cod'}
                    onSelect={() => setPaymentMethod('cod')}
                    title="Cash on Delivery"
                    description="Pay cash or UPI to the delivery partner"
                  />
                  <RadioCard
                    selected={paymentMethod === 'upi'}
                    onSelect={() => setPaymentMethod('upi')}
                    title="UPI / Online Payment"
                    description="Instant confirmation via GPay, PhonePe, Paytm"
                    rightContent={
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-info text-[10px] font-extrabold border border-blue-200">
                          GPay
                        </span>
                        <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 text-[10px] font-extrabold border border-purple-200">
                          PhonePe
                        </span>
                      </div>
                    }
                  />
                </div>
              </Card>

              {/* Total Breakdown Card */}
              <Card padding="md" className="space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-ink-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-ink-900">
                      {formatINR(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-ink-600">
                    <span>Delivery</span>
                    <span className="font-semibold text-primary-700">
                      {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-ink-600">
                    <span>Estimated GST (5%)</span>
                    <span className="font-semibold text-ink-900">
                      {formatINR(gst)}
                    </span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-primary-700">
                      <span>Coupon Discount ({couponCode})</span>
                      <span className="font-bold">
                        -{formatINR(couponDiscount)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <span className="text-base font-bold text-ink-900">
                    Total Amount
                  </span>
                  <motion.span
                    key={grandTotal}
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    className="text-2xl font-extrabold text-primary-800 tabular-nums"
                  >
                    {formatINR(grandTotal)}
                  </motion.span>
                </div>

                <Button
                  fullWidth
                  size="lg"
                  loading={checkoutMutation.isPending}
                  onClick={handleCheckout}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Proceed to Checkout
                </Button>
              </Card>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Checkout Bar (above BottomTabBar) */}
      {items.length > 0 && (
        <div className="md:hidden fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-border px-4 py-3 shadow-[0_-4px_16px_rgba(17,24,39,0.06)] flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-ink-400">Total Amount</p>
            <p className="text-lg font-extrabold text-primary-800">
              {formatINR(grandTotal)}
            </p>
          </div>
          <Button
            size="md"
            className="h-12 flex-1 max-w-[210px]"
            loading={checkoutMutation.isPending}
            onClick={handleCheckout}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Proceed to Checkout
          </Button>
        </div>
      )}

      {/* Edit Address Modal */}
      <Modal
        open={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title="Edit Shipping Address"
      >
        <form
          onSubmit={handleSubmit((data) => saveAddressMutation.mutate(data))}
          className="space-y-3.5"
        >
          <Input
            label="Recipient Name"
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Mobile Number"
            error={errors.mobile?.message}
            {...register('mobile')}
          />
          <Input
            label="Address Line"
            error={errors.line1?.message}
            {...register('line1')}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="City"
              error={errors.city?.message}
              {...register('city')}
            />
            <Input
              label="State"
              error={errors.state?.message}
              {...register('state')}
            />
          </div>
          <Input
            label="PIN Code"
            error={errors.pincode?.message}
            {...register('pincode')}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              onClick={() => setAddressModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={saveAddressMutation.isPending}>
              Save Address
            </Button>
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
