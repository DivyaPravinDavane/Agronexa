'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Drawer,
  ErrorState,
  Input,
  SearchBar,
  Select,
  Skeleton,
  Table,
  Textarea,
  type TableColumn,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { getCategories, getProducts, saveAdminProduct } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import type { CategorySlug, Product } from '@/types';
import { toast } from 'sonner';

const productSchema = z.object({
  name: z.string().min(2, 'Product name required'),
  category: z.string().min(1, 'Category required'),
  price: z.coerce.number().min(1, 'Valid price required'),
  mrp: z.coerce.number().min(1, 'Valid MRP required'),
  stock: z.coerce.number().min(0, 'Stock >= 0'),
  unit: z.string().min(1, 'Unit required'),
  commissionOverridePercent: z.coerce.number().optional(),
  shortDescription: z.string().min(5, 'Short description required'),
});

type ProductForm = z.infer<typeof productSchema>;

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const { data: products = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => getProducts(),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
  });

  const saveMutation = useMutation({
    mutationFn: (vals: ProductForm) =>
      saveAdminProduct({
        ...vals,
        id: editing?.id,
        category: vals.category as CategorySlug,
        images: previewImg
          ? [previewImg]
          : editing?.images ?? ['/images/products/organic-fertilizer.svg'],
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      setDrawerOpen(false);
      setEditing(null);
      setPreviewImg(null);
      toast.success('Product saved to catalog');
    },
  });

  const openAdd = () => {
    setEditing(null);
    setPreviewImg(null);
    reset({
      name: '',
      category: 'fertilizers',
      price: 499,
      mrp: 699,
      stock: 100,
      unit: '5 kg Bag',
      shortDescription: '',
    });
    setDrawerOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setPreviewImg(p.images[0]);
    reset({
      name: p.name,
      category: p.category,
      price: p.price,
      mrp: p.mrp,
      stock: p.stock,
      unit: p.unit,
      commissionOverridePercent: p.commissionOverridePercent,
      shortDescription: p.shortDescription,
    });
    setDrawerOpen(true);
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.categoryName.toLowerCase().includes(search.toLowerCase())
  );

  const columns: TableColumn<Product>[] = [
    {
      key: 'product',
      header: 'Product',
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-canvas border border-border shrink-0">
            <Image src={r.images[0]} alt={r.name} fill className="object-cover" />
          </div>
          <div>
            <p className="font-bold text-ink-900">{r.name}</p>
            <p className="text-xs text-ink-400">{r.unit}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (r) => <Badge variant="green">{r.categoryName}</Badge>,
    },
    {
      key: 'price',
      header: 'Price / MRP',
      align: 'right',
      render: (r) => (
        <div>
          <span className="font-extrabold text-primary-800">
            {formatINR(r.price)}
          </span>{' '}
          <span className="text-xs text-ink-400 line-through">
            {formatINR(r.mrp)}
          </span>
        </div>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      align: 'right',
      render: (r) => (
        <Badge variant={r.stock > 20 ? 'green' : r.stock > 0 ? 'amber' : 'red'}>
          {r.stock > 0 ? `${r.stock} units` : 'Out of Stock'}
        </Badge>
      ),
    },
    {
      key: 'override',
      header: 'Comm. Override',
      align: 'right',
      render: (r) =>
        r.commissionOverridePercent ? (
          <Badge variant="blue">{r.commissionOverridePercent}% L1</Badge>
        ) : (
          <span className="text-xs text-ink-400">Default</span>
        ),
    },
    {
      key: 'edit',
      header: '',
      align: 'right',
      render: (r) => (
        <Button
          size="xs"
          variant="soft"
          leftIcon={<Pencil className="w-3.5 h-3.5" />}
          onClick={() => openEdit(r)}
        >
          Edit
        </Button>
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
              Manage Products
            </h1>
            <p className="text-sm text-ink-600 mt-0.5">
              Update inventory, pricing, product images &amp; optional per-product commission overrides
            </p>
          </div>
          <Button
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={openAdd}
          >
            Add Product
          </Button>
        </div>

        <Card padding="md" className="space-y-4">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search products or categories..."
            className="max-w-sm"
          />
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : (
            <Table columns={columns} data={filtered} />
          )}
        </Card>
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add New Product'}
      >
        <form
          onSubmit={handleSubmit((vals) => saveMutation.mutate(vals))}
          className="space-y-4"
        >
          <div className="space-y-2">
            <label className="text-sm font-medium text-ink-900">
              Product Image Preview
            </label>
            <div className="flex items-center gap-3">
              <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-canvas border border-border shrink-0">
                <Image
                  src={previewImg ?? '/images/products/organic-fertilizer.svg'}
                  alt="Preview"
                  fill
                  className="object-cover"
                />
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setPreviewImg(URL.createObjectURL(file));
                }}
                className="text-xs text-ink-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-primary-50 file:text-primary-800 file:font-semibold"
              />
            </div>
          </div>

          <Input
            label="Product Name"
            error={errors.name?.message}
            {...register('name')}
          />

          <Select
            label="Category"
            options={categories.map((c) => ({ label: c.name, value: c.slug }))}
            {...register('category')}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Selling Price (₹)"
              type="number"
              error={errors.price?.message}
              {...register('price')}
            />
            <Input
              label="MRP (₹)"
              type="number"
              error={errors.mrp?.message}
              {...register('mrp')}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Stock Units"
              type="number"
              error={errors.stock?.message}
              {...register('stock')}
            />
            <Input
              label="Pack Unit"
              placeholder="e.g. 5 kg Bag"
              error={errors.unit?.message}
              {...register('unit')}
            />
          </div>

          <Input
            label="Optional L1 Commission Override (%)"
            type="number"
            step="0.5"
            placeholder="Leave blank for global default"
            {...register('commissionOverridePercent')}
          />

          <Textarea
            label="Short Description"
            error={errors.shortDescription?.message}
            {...register('shortDescription')}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              {editing ? 'Update Product' : 'Create Product'}
            </Button>
          </div>
        </form>
      </Drawer>
    </PageTransition>
  );
}
