'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ShoppingCart, Check, Star, Share2 } from 'lucide-react';
import type { Product } from '@/types';
import { formatINR } from '@/lib/format';
import { useCartStore } from '@/stores/useCartStore';
import { useAppStore } from '@/stores/useAppStore';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export function ProductCard({
  product,
  layout = 'grid',
  onShare,
}: {
  product: Product;
  layout?: 'grid' | 'list';
  onShare?: (product: Product) => void;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const triggerFlyingDot = useAppStore((s) => s.triggerFlyingDot);
  const [justAdded, setJustAdded] = useState(false);

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;

    const rect = e.currentTarget.getBoundingClientRect();
    addItem(product, 1);
    triggerFlyingDot(rect.left + rect.width / 2, rect.top);
    setJustAdded(true);
    toast.success(`${product.name} added to cart`);
    setTimeout(() => setJustAdded(false), 1400);
  };

  if (layout === 'list') {
    return (
      <motion.div
        layout
        className="group bg-white rounded-2xl border border-border shadow-soft hover:shadow-soft-lg hover:border-primary-200 transition-all overflow-hidden flex flex-col sm:flex-row"
      >
        <Link
          href={`/products/${product.slug}`}
          className="relative sm:w-52 h-44 sm:h-auto shrink-0 bg-canvas overflow-hidden"
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {product.discountPercent > 0 && (
            <Badge
              variant="solid"
              className="absolute top-2.5 left-2.5 text-[11px]"
            >
              {product.discountPercent}% OFF
            </Badge>
          )}
        </Link>
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-primary-700">
                {product.categoryName} • {product.unit}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-600">
                <Star className="w-3.5 h-3.5 fill-accent-orange text-accent-orange" />
                {product.rating} ({product.reviewLabel})
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-base sm:text-lg font-bold text-ink-900 group-hover:text-primary-700 transition-colors mt-1">
                {product.name}
              </h3>
            </Link>
            <p className="text-sm text-ink-600 mt-1 line-clamp-2">
              {product.shortDescription}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/70">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-primary-800">
                {formatINR(product.price)}
              </span>
              <span className="text-sm text-ink-400 line-through">
                {formatINR(product.mrp)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {onShare && (
                <button
                  type="button"
                  onClick={() => onShare(product)}
                  className="h-10 px-3.5 rounded-xl border border-primary-200 bg-primary-50 text-primary-800 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-primary-100 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" /> Share & Earn
                </button>
              )}
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleAddToCart}
                className={cn(
                  'h-10 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-95',
                  product.stock <= 0
                    ? 'bg-gray-100 text-ink-400 cursor-not-allowed'
                    : justAdded
                    ? 'bg-success text-white'
                    : 'bg-primary-700 hover:bg-primary-800 text-white'
                )}
              >
                {product.stock <= 0 ? (
                  'Out of Stock'
                ) : justAdded ? (
                  <>
                    <Check className="w-4 h-4" /> Added
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" /> Add to Cart
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group bg-white rounded-2xl border border-border shadow-soft hover:shadow-soft-lg hover:border-primary-200 transition-all overflow-hidden flex flex-col"
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/3] w-full bg-canvas overflow-hidden"
      >
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.discountPercent > 0 && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-primary-700 text-white text-[11px] font-bold shadow-sm">
            {product.discountPercent}% OFF
          </span>
        )}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-ink-900/40 flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-white text-ink-900 text-xs font-bold">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-ink-400">
            <span>{product.categoryName}</span>
            <span className="inline-flex items-center gap-0.5 font-semibold text-ink-600">
              <Star className="w-3.5 h-3.5 fill-accent-orange text-accent-orange" />
              {product.rating}
            </span>
          </div>
          <Link href={`/products/${product.slug}`}>
            <h3 className="text-[15px] font-bold text-ink-900 group-hover:text-primary-700 transition-colors mt-1 line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-base font-extrabold text-primary-800">
              {formatINR(product.price)}
            </span>
            <span className="text-xs text-ink-400 line-through">
              {formatINR(product.mrp)}
            </span>
            <span className="text-[11px] text-ink-400 ml-auto">
              {product.unit}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={product.stock <= 0}
          onClick={handleAddToCart}
          className={cn(
            'w-full h-10 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-95',
            product.stock <= 0
              ? 'bg-gray-100 text-ink-400 cursor-not-allowed'
              : justAdded
              ? 'bg-success text-white'
              : 'bg-primary-700 hover:bg-primary-800 text-white shadow-sm'
          )}
        >
          {product.stock <= 0 ? (
            'Out of Stock'
          ) : justAdded ? (
            <>
              <Check className="w-4 h-4" /> Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4" /> Add to Cart
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
