'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  Share2,
  ShoppingCart,
  Star,
  ZoomIn,
  Check,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Modal,
  QuantityStepper,
  Skeleton,
  Tabs,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { ProductCard } from '@/components/store/ProductCard';
import { ShareEarnSheet } from '@/components/store/ShareEarnSheet';
import { getProduct, getProducts } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import { useCartStore } from '@/stores/useCartStore';
import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? 'organic-fertilizer';

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const role = useAppStore((s) => s.role);
  const setBecomeAgentModalOpen = useAppStore((s) => s.setBecomeAgentModalOpen);
  const triggerFlyingDot = useAppStore((s) => s.triggerFlyingDot);

  const {
    data: product,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => getProduct(slug),
  });

  const { data: allProducts = [] } = useQuery({
    queryKey: ['related-products'],
    queryFn: () => getProducts({ sort: 'popular' }),
  });

  const related = allProducts
    .filter((p) => p.slug !== slug)
    .slice(0, 4);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Skeleton className="h-5 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Skeleton className="lg:col-span-6 h-[420px] rounded-2xl" />
          <div className="lg:col-span-6 space-y-4">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-10 w-52" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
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

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          title="Product not found"
          description="This agricultural product may have been moved or is no longer listed."
          actionLabel="Browse All Products"
          onAction={() => (window.location.href = '/products')}
        />
      </div>
    );
  }

  const activeImage = product.images[selectedImageIdx] ?? product.images[0];

  const handleShareEarn = () => {
    if (role === 'agent' || role === 'admin') {
      setShareOpen(true);
    } else {
      setBecomeAgentModalOpen(true);
    }
  };

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (product.stock <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    addItem(product, qty);
    triggerFlyingDot(rect.left + rect.width / 2, rect.top);
    setJustAdded(true);
    toast.success(`Added ${qty} × ${product.name} to cart`);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 pb-24 md:pb-8 space-y-8">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            {
              label: product.categoryName,
              href: `/products?category=${product.category}`,
            },
            { label: product.name },
          ]}
        />

        {/* MAIN PRODUCT CARD */}
        <Card padding="md" className="sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Gallery: Swipeable Carousel on Mobile + Thumbnails */}
          <div className="lg:col-span-6 space-y-3">
            {/* Mobile Swipeable Carousel */}
            <div className="sm:hidden">
              <div
                onScroll={(e) => {
                  const el = e.currentTarget;
                  const idx = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
                  setSelectedImageIdx(Math.min(product.images.length - 1, Math.max(0, idx)));
                }}
                className="flex overflow-x-auto hide-scrollbar snap-x snap-mandatory rounded-2xl border border-border bg-canvas"
              >
                {product.images.slice(0, 3).map((img, idx) => (
                  <div
                    key={`${img}-m-${idx}`}
                    onClick={() => setLightboxOpen(true)}
                    className="snap-center shrink-0 w-full relative aspect-square"
                  >
                    <Image
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      priority={idx === 0}
                      sizes="100vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-center gap-1.5 mt-2.5">
                {product.images.slice(0, 3).map((_, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      'h-1.5 rounded-full transition-all',
                      selectedImageIdx === idx
                        ? 'w-6 bg-primary-700'
                        : 'w-1.5 bg-primary-200'
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Tablet/Desktop Zoomable Hero Image */}
            <div
              onClick={() => setLightboxOpen(true)}
              className="hidden sm:block group relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-canvas border border-border cursor-zoom-in"
            >
              <Image
                src={activeImage}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink-900 shadow-sm">
                <ZoomIn className="w-3.5 h-3.5 text-primary-700" /> Zoom
              </span>
            </div>

            {/* 3 clickable thumbnails */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {product.images.slice(0, 3).map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={cn(
                    'relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all bg-canvas',
                    selectedImageIdx === idx
                      ? 'border-primary-700 ring-2 ring-primary-500/20'
                      : 'border-border hover:border-primary-300'
                  )}
                >
                  <Image
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    fill
                    sizes="33vw"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right Details */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
                  {product.name}
                </h1>
                <div className="flex items-center gap-2 mt-2">
                  <div className="inline-flex items-center gap-1 text-accent-orange">
                    <Star className="w-4 h-4 fill-accent-orange" />
                    <span className="text-sm font-bold text-ink-900">
                      {product.rating}
                    </span>
                  </div>
                  <span className="text-sm text-ink-400">
                    ({product.reviewLabel})
                  </span>
                  <span className="text-ink-400">•</span>
                  <span
                    className={cn(
                      'text-xs font-semibold',
                      product.stock > 0 ? 'text-primary-700' : 'text-danger'
                    )}
                  >
                    {product.stock > 0
                      ? `In Stock (${product.unit})`
                      : 'Currently Out of Stock'}
                  </span>
                </div>
              </div>

              {/* Price Row */}
              <div className="flex items-center flex-wrap gap-3">
                <span className="text-3xl font-extrabold text-primary-800">
                  {formatINR(product.price)}
                </span>
                <span className="text-lg text-ink-400 line-through">
                  {formatINR(product.mrp)}
                </span>
                <Badge variant="solid">{product.discountPercent}% OFF</Badge>
              </div>

              <p className="text-sm sm:text-base text-ink-600 leading-relaxed">
                {product.shortDescription}
              </p>

              {/* 3 green-check bullets */}
              <ul className="space-y-2.5 pt-1">
                {product.highlights.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-center gap-2.5 text-sm font-medium text-ink-900"
                  >
                    <CheckCircle2 className="w-5 h-5 text-primary-600 shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              {/* Quantity Stepper */}
              <div className="flex items-center gap-4 pt-2">
                <span className="text-sm font-semibold text-ink-600">
                  Quantity
                </span>
                <QuantityStepper value={qty} onChange={setQty} />
              </div>

              {/* Action Buttons: Share & Earn (green) + Add to Cart (outlined) */}
              <div className="space-y-3 pt-2">
                <Button
                  fullWidth
                  size="lg"
                  onClick={handleShareEarn}
                  leftIcon={<Share2 className="w-5 h-5" />}
                  rightIcon={<Share2 className="w-4 h-4 opacity-80" />}
                >
                  Share &amp; Earn
                </Button>

                <Button
                  fullWidth
                  size="lg"
                  variant="outline"
                  disabled={product.stock <= 0}
                  onClick={handleAddToCart}
                  leftIcon={
                    justAdded ? (
                      <Check className="w-5 h-5 text-success" />
                    ) : (
                      <ShoppingCart className="w-5 h-5" />
                    )
                  }
                >
                  {product.stock <= 0
                    ? 'Out of Stock'
                    : justAdded
                    ? 'Added to Cart ✓'
                    : 'Add to Cart'}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border text-xs text-ink-600">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-primary-700 shrink-0" />
                <span>Free Standard Delivery (3–5 days)</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary-700 shrink-0" />
                <span>Verified Quality &amp; COD Available</span>
              </div>
            </div>
          </div>
        </Card>

        {/* TABS: Description / Specifications / Reviews */}
        <Card padding="lg" className="space-y-5">
          <Tabs
            variant="underline"
            layoutId="productDetailTab"
            activeId={activeTab}
            onChange={setActiveTab}
            items={[
              { id: 'description', label: 'Description' },
              {
                id: 'specifications',
                label: 'Specifications',
                count: product.specs.length,
              },
              {
                id: 'reviews',
                label: 'Reviews',
                count: product.reviews.length,
              },
            ]}
          />

          {activeTab === 'description' && (
            <div className="space-y-3 text-sm sm:text-base text-ink-600 leading-relaxed max-w-3xl">
              <p>{product.description}</p>
              <p>
                Every order placed through an Agronexa agent link automatically
                credits multi-level commissions once the order is delivered.
              </p>
            </div>
          )}

          {activeTab === 'specifications' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {product.specs.map((s) => (
                <div
                  key={s.label}
                  className="flex items-center justify-between gap-4 rounded-xl bg-canvas border border-border px-4 py-3 text-sm"
                >
                  <span className="text-ink-600">{s.label}</span>
                  <span className="font-bold text-ink-900 text-right">
                    {s.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              {product.reviews.length === 0 ? (
                <p className="text-sm text-ink-400">
                  No farmer reviews yet for this item. Be the first to review
                  after delivery!
                </p>
              ) : (
                product.reviews.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-border p-4 bg-canvas/50 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-ink-900">
                          {r.author}
                        </p>
                        <p className="text-xs text-ink-400">
                          {r.location} • {r.date}
                        </p>
                      </div>
                      <div className="flex items-center gap-0.5 text-accent-orange">
                        {[...Array(r.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-ink-600 leading-relaxed">
                      {r.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </Card>

        {/* RELATED PRODUCTS (2-col on mobile) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-ink-900">
              Farmers Also Bought
            </h2>
            <Link
              href="/products"
              className="text-sm font-semibold text-primary-700 hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>

      {/* Mobile Sticky Action Bar (positioned cleanly above BottomTabBar) */}
      <div className="md:hidden fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-border px-4 py-2.5 shadow-[0_-4px_16px_rgba(17,24,39,0.06)]">
        <div className="grid grid-cols-2 gap-2.5">
          <Button
            variant="outline"
            size="md"
            className="h-11"
            onClick={handleShareEarn}
            leftIcon={<Share2 className="w-4 h-4" />}
          >
            Share &amp; Earn
          </Button>
          <Button
            size="md"
            className="h-11"
            disabled={product.stock <= 0}
            onClick={handleAddToCart}
            leftIcon={
              justAdded ? (
                <Check className="w-4 h-4" />
              ) : (
                <ShoppingCart className="w-4 h-4" />
              )
            }
          >
            {product.stock <= 0
              ? 'Out of Stock'
              : justAdded
              ? 'Added ✓'
              : 'Add to Cart'}
          </Button>
        </div>
      </div>

      {/* Lightbox Modal */}
      <Modal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={product.name}
        size="lg"
      >
        <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-canvas">
          <Image
            src={activeImage}
            alt={product.name}
            fill
            className="object-contain"
          />
        </div>
      </Modal>

      {/* Share & Earn Sheet */}
      <ShareEarnSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        product={product}
      />
    </PageTransition>
  );
}
