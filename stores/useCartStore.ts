'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product } from '@/types';

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  couponDiscount: number;
  deliveryOption: 'standard' | 'express';
  addItem: (product: Product, qty?: number) => void;
  removeItem: (productId: string) => CartItem | undefined;
  restoreItem: (item: CartItem) => void;
  updateQuantity: (productId: string, qty: number) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  clearCoupon: () => void;
  setDeliveryOption: (opt: 'standard' | 'express') => void;
  clearCart: () => void;
}

const INITIAL_CART: CartItem[] = [
  {
    productId: 'prod-1',
    slug: 'organic-fertilizer',
    name: 'Organic Fertilizer',
    price: 499,
    mrp: 699,
    image: '/images/products/organic-fertilizer.svg',
    unit: '5 kg Bag',
    quantity: 1,
  },
  {
    productId: 'prod-2',
    slug: 'hybrid-seeds',
    name: 'Hybrid Seeds',
    price: 299,
    mrp: 399,
    image: '/images/products/hybrid-seeds.svg',
    unit: '500 g Pack',
    quantity: 1,
  },
];

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: INITIAL_CART,
      couponCode: null,
      couponDiscount: 0,
      deliveryOption: 'standard',
      addItem: (product, qty = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.productId === product.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === product.id
                  ? { ...i, quantity: i.quantity + qty }
                  : i
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                productId: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                mrp: product.mrp,
                image: product.images[0],
                unit: product.unit,
                quantity: qty,
              },
            ],
          };
        }),
      removeItem: (productId) => {
        const target = get().items.find((i) => i.productId === productId);
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }));
        return target;
      },
      restoreItem: (item) =>
        set((state) => {
          const exists = state.items.some((i) => i.productId === item.productId);
          if (exists) return state;
          return { items: [item, ...state.items] };
        }),
      updateQuantity: (productId, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.productId !== productId)
              : state.items.map((i) =>
                  i.productId === productId ? { ...i, quantity: qty } : i
                ),
        })),
      applyCoupon: (rawCode) => {
        const code = rawCode.trim().toUpperCase();
        const subtotal = get().items.reduce((s, i) => s + i.price * i.quantity, 0);
        if (code === 'KISAN10') {
          const discount = Math.min(Math.round(subtotal * 0.1), 250);
          set({ couponCode: code, couponDiscount: discount });
          return { ok: true, message: `KISAN10 applied! You save ₹${discount}` };
        }
        if (code === 'AGRI100' && subtotal >= 500) {
          set({ couponCode: code, couponDiscount: 100 });
          return { ok: true, message: 'AGRI100 applied! Flat ₹100 off' };
        }
        if (code === 'AGRI100') {
          return { ok: false, message: 'Minimum cart value ₹500 required for AGRI100' };
        }
        return { ok: false, message: 'Invalid coupon. Try KISAN10 or AGRI100' };
      },
      clearCoupon: () => set({ couponCode: null, couponDiscount: 0 }),
      setDeliveryOption: (deliveryOption) => set({ deliveryOption }),
      clearCart: () =>
        set({ items: [], couponCode: null, couponDiscount: 0, deliveryOption: 'standard' }),
    }),
    {
      name: 'agrinexxa-cart',
    }
  )
);
