'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ShoppingCart, Check, Star, Share2, Heart } from 'lucide-react';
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
  const [wishlisted, setWishlisted] = useState(false);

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

  const toggleWishlist = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !wishlisted;
    setWishlisted(next);
    toast(next ? 'Saved to wishlist' : 'Removed from wishlist');
  };

  if (layout === 'list') {
    return (
      <motion.div
        layout
        className="group bg-white rounded-2xl border border-border shadow-soft hover:border-primary-200 transition-all overflow-hidden flex flex-col sm:flex-row"
      >
        <Link
          href={`/products/${product.slug}`}
          className="relative sm:w-48 aspect-square sm:aspect-auto sm:h-auto shrink-0 bg-canvas overflow-hidden"
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, 192px"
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
        <div className="p-4 flex-1 flex flex-col justify-between gap-3 min-w-0">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-primary-700 truncate">
                {product.categoryName} • {product.unit}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-600 shrink-0">
                <Star className="w-3.5 h-3.5 fill-accent-orange text-accent-orange" />
                {product.rating}
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-base font-bold text-ink-900 group-hover:text-primary-700 transition-colors mt-1 line-clamp-2">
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
                  className="h-11 px-3.5 rounded-xl border border-primary-200 bg-primary-50 text-primary-800 text-xs font-semibold inline-flex items-center gap-1.5 active:scale-95"
                >
                  <Share2 className="w-3.5 h-3.5" /> Share
                </button>
              )}
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleAddToCart}
                className={cn(
                  'h-11 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-95',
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
      className="group bg-white rounded-2xl border border-border shadow-soft hover-lift hover:border-primary-200 transition-all overflow-hidden flex flex-col min-w-0"
    >
      <div className="relative aspect-square w-full bg-canvas overflow-hidden">
        <Link
          href={`/products/${product.slug}`}
          className="block relative w-full h-full"
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        {product.discountPercent > 0 && (
          <span className="pointer-events-none absolute top-2 left-2 px-2 py-0.5 rounded-full bg-primary-700 text-white text-[10px] sm:text-[11px] font-bold shadow-sm">
            {product.discountPercent}% OFF
          </span>
        )}
        {/* 44x44px tappable Wishlist Heart in image corner */}
        <button
          type="button"
          onClick={toggleWishlist}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={wishlisted}
          className="absolute top-0.5 right-0.5 w-11 h-11 flex items-center justify-center active:scale-90 transition-transform"
        >
          <span className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center">
            <Heart
              className={cn(
                'w-4 h-4 transition-colors',
                wishlisted ? 'fill-danger text-danger' : 'text-ink-600'
              )}
            />
          </span>
        </button>

        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-ink-900/40 flex items-center justify-center pointer-events-none">
            <span className="px-3 py-1 rounded-full bg-white text-ink-900 text-xs font-bold">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5 min-w-0">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-1 text-[11px] text-ink-400">
            <span className="truncate">{product.categoryName}</span>
            <span className="inline-flex items-center gap-0.5 font-semibold text-ink-600 shrink-0">
              <Star className="w-3 h-3 fill-accent-orange text-accent-orange" />
              {product.rating}
            </span>
          </div>
          <Link href={`/products/${product.slug}`}>
            <h3 className="text-[14px] sm:text-[15px] font-bold text-ink-900 group-hover:text-primary-700 transition-colors mt-1 line-clamp-2 leading-snug min-h-[38px]">
              {product.name}
            </h3>
          </Link>
          <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5 mt-1">
            <span className="text-base font-extrabold text-primary-800">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <span className="text-xs text-ink-400 line-through">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={product.stock <= 0}
          onClick={handleAddToCart}
          className={cn(
            'w-full h-10 sm:h-11 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all active:scale-95',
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
              <Check className="w-4 h-4" /> Added
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
