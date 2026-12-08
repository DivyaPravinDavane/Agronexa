'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  List,
  SlidersHorizontal,
  Star,
  RotateCcw,
} from 'lucide-react';
import {
  BottomSheet,
  Breadcrumbs,
  Button,
  Card,
  Checkbox,
  EmptyState,
  ErrorState,
  Pagination,
  SearchBar,
  Select,
  Skeleton,
  Switch,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { ProductCard } from '@/components/store/ProductCard';
import { ShareEarnSheet } from '@/components/store/ShareEarnSheet';
import { getCategories, getProducts } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import { useAppStore } from '@/stores/useAppStore';
import type { Product } from '@/types';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 6;

function ProductsContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('category') ?? 'all';
  const initialSearch = searchParams.get('search') ?? '';

  const [search, setSearch] = useState(initialSearch);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCat !== 'all' ? [initialCat] : []
  );
  const [maxPrice, setMaxPrice] = useState(5000);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<'popular' | 'price-asc' | 'price-desc' | 'newest'>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [shareProduct, setShareProduct] = useState<Product | null>(null);

  const role = useAppStore((s) => s.role);
  const setBecomeAgentModalOpen = useAppStore((s) => s.setBecomeAgentModalOpen);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const { data: allProducts, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['products-catalog', sort],
    queryFn: () => getProducts({ sort }),
  });

  const filtered = useMemo(() => {
    let list = allProducts ?? [];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
      );
    }
    if (selectedCategories.length > 0) {
      list = list.filter((p) => selectedCategories.includes(p.category));
    }
    list = list.filter((p) => p.price <= maxPrice);
    if (minRating > 0) {
      list = list.filter((p) => p.rating >= minRating);
    }
    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }
    return list;
  }, [allProducts, search, selectedCategories, maxPrice, minRating, inStockOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const toggleCategory = (slug: string) => {
    setPage(1);
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    );
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedCategories([]);
    setMaxPrice(5000);
    setMinRating(0);
    setInStockOnly(false);
    setPage(1);
  };

  const handleShareClick = (product: Product) => {
    if (role === 'agent' || role === 'admin') {
      setShareProduct(product);
    } else {
      setBecomeAgentModalOpen(true);
    }
  };

  const renderFilterControls = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-ink-900 uppercase tracking-wide">
          Filters
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Category checkboxes */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold text-ink-600 uppercase">Category</p>
        {categories.map((cat) => (
          <Checkbox
            key={cat.id}
            checked={selectedCategories.includes(cat.slug)}
            onChange={() => toggleCategory(cat.slug)}
            label={
              <span className="flex items-center justify-between gap-2">
                <span>{cat.name}</span>
                <span className="text-xs text-ink-400">({cat.productCount})</span>
              </span>
            }
          />
        ))}
      </div>

      {/* Price range slider */}
      <div className="space-y-2.5 pt-2 border-t border-border">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-ink-600 uppercase">Max Price</span>
          <span className="font-bold text-primary-800">
            Up to {formatINR(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={100}
          max={5000}
          step={50}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setPage(1);
          }}
          className="w-full accent-primary-700 cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-ink-400">
          <span>₹100</span>
          <span>₹5,000</span>
        </div>
      </div>

      {/* Rating */}
      <div className="space-y-2 pt-2 border-t border-border">
        <p className="text-xs font-bold text-ink-600 uppercase">Min Rating</p>
        <div className="flex flex-wrap gap-1.5">
          {[0, 4, 4.5, 4.7].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setMinRating(r);
                setPage(1);
              }}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                minRating === r
                  ? 'bg-primary-700 text-white border-primary-700'
                  : 'bg-white text-ink-600 border-border hover:bg-primary-50'
              )}
            >
              {r === 0 ? (
                'All'
              ) : (
                <>
                  {r}+ <Star className="w-3 h-3 fill-current" />
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* In-stock toggle */}
      <div className="pt-2 border-t border-border">
        <Switch
          checked={inStockOnly}
          onChange={(v) => {
            setInStockOnly(v);
            setPage(1);
          }}
          label="In Stock Only"
        />
      </div>
    </div>
  );

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <Breadcrumbs
          items={[{ label: 'Home', href: '/' }, { label: 'Products' }]}
        />

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
              Agricultural Products
            </h1>
            <p className="text-sm text-ink-600 mt-1">
              Certified seeds, organic fertilizers, crop protection &amp; farm tools
            </p>
          </div>
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search organic fertilizer, seeds..."
            className="w-full sm:w-72"
          />
        </div>

        {/* Category quick chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategories([]);
              setPage(1);
            }}
            className={cn(
              'px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors shrink-0',
              selectedCategories.length === 0
                ? 'bg-primary-700 text-white border-primary-700'
                : 'bg-white text-ink-600 border-border hover:border-primary-300'
            )}
          >
            All Categories
          </button>
          {categories.map((cat) => {
            const active = selectedCategories.includes(cat.slug);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.slug)}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors shrink-0',
                  active
                    ? 'bg-primary-700 text-white border-primary-700'
                    : 'bg-white text-ink-600 border-border hover:border-primary-300'
                )}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Filter Panel */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-20">
            <Card padding="md">{renderFilterControls()}</Card>
          </aside>

          {/* Catalog Column */}
          <div className="lg:col-span-9 space-y-4">
            {/* Top Bar: Sticky on mobile with Filter + Sort + View Toggle */}
            <div className="sticky top-14 md:static z-20 flex flex-wrap items-center justify-between gap-2.5 bg-white/95 backdrop-blur-md rounded-2xl border border-border px-3.5 py-2.5 shadow-soft">
              <div className="flex items-center gap-2">
                <Button
                  variant="soft"
                  size="sm"
                  onClick={() => setMobileFilterOpen(true)}
                  leftIcon={<SlidersHorizontal className="w-4 h-4" />}
                  className="lg:hidden min-h-[44px]"
                >
                  Filters
                </Button>
                <p className="text-xs sm:text-sm text-ink-600">
                  <span className="font-bold text-ink-900">
                    {filtered.length}
                  </span>{' '}
                  items
                </p>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <div className="w-40 sm:w-44">
                  <Select
                    aria-label="Sort products"
                    value={sort}
                    onChange={(e) =>
                      setSort(
                        e.target.value as
                          | 'popular'
                          | 'price-asc'
                          | 'price-desc'
                          | 'newest'
                      )
                    }
                    options={[
                      { label: 'Popular', value: 'popular' },
                      { label: 'Price: Low–High', value: 'price-asc' },
                      { label: 'Price: High–Low', value: 'price-desc' },
                      { label: 'Newest', value: 'newest' },
                    ]}
                  />
                </div>
                <div className="hidden sm:flex items-center rounded-xl border border-border p-1 bg-canvas">
                  <button
                    type="button"
                    aria-label="Grid view"
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-2 rounded-lg transition-colors',
                      viewMode === 'grid'
                        ? 'bg-white text-primary-700 shadow-sm'
                        : 'text-ink-400 hover:text-ink-900'
                    )}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="List view"
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-2 rounded-lg transition-colors',
                      viewMode === 'list'
                        ? 'bg-white text-primary-700 shadow-sm'
                        : 'text-ink-400 hover:text-ink-900'
                    )}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Product Grid (2-col on mobile!) / List */}
            {isError ? (
              <ErrorState
                message={(error as Error)?.message}
                onRetry={() => refetch()}
              />
            ) : isLoading ? (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} padding="sm" className="space-y-2.5">
                    <Skeleton className="aspect-square rounded-xl" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-10 rounded-xl" />
                  </Card>
                ))}
              </div>
            ) : paginated.length === 0 ? (
              <EmptyState
                title="No matching products"
                description="Try clearing your price filter or searching for another agri category."
                actionLabel="Reset All Filters"
                onAction={resetFilters}
              />
            ) : (
              <>
                <motion.div
                  layout
                  className={cn(
                    viewMode === 'grid'
                      ? 'grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5'
                      : 'space-y-4'
                  )}
                >
                  {paginated.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      layout={viewMode}
                      onShare={handleShareClick}
                    />
                  ))}
                </motion.div>

                <Pagination
                  page={currentPage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter BottomSheet with Sticky Apply/Clear Footer */}
      <BottomSheet
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Products"
        footer={
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="outline"
              size="lg"
              className="h-12"
              onClick={resetFilters}
            >
              Clear All
            </Button>
            <Button
              size="lg"
              className="h-12"
              onClick={() => setMobileFilterOpen(false)}
            >
              Apply ({filtered.length})
            </Button>
          </div>
        }
      >
        {renderFilterControls()}
      </BottomSheet>

      <ShareEarnSheet
        open={Boolean(shareProduct)}
        onClose={() => setShareProduct(null)}
        product={shareProduct}
      />
    </PageTransition>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
