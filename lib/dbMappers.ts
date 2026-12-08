import type {
  AgentStatus,
  CommissionStatus,
  OrderStatus,
  Product,
  WithdrawalStatus,
} from '@/types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDbDate(d: Date | string | null | undefined): string {
  if (!d) return '—';
  const dt = typeof d === 'string' ? new Date(d) : d;
  if (Number.isNaN(dt.getTime())) return String(d);
  const day = String(dt.getDate()).padStart(2, '0');
  const mon = MONTHS[dt.getMonth()];
  const yr = dt.getFullYear();
  return `${day} ${mon} ${yr}`;
}

export function formatDbDateTime(d: Date | string | null | undefined): string {
  if (!d) return '—';
  const dt = typeof d === 'string' ? new Date(d) : d;
  if (Number.isNaN(dt.getTime())) return String(d);
  const datePart = formatDbDate(dt);
  const hrs = dt.getHours();
  const mins = String(dt.getMinutes()).padStart(2, '0');
  const ampm = hrs >= 12 ? 'PM' : 'AM';
  const h12 = hrs % 12 || 12;
  return `${datePart}, ${String(h12).padStart(2, '0')}:${mins} ${ampm}`;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function normalizeProductImages(rawJson: string | null | undefined): string[] {
  const parsed = safeJsonParse<string[]>(rawJson, []);
  const mapped = parsed
    .filter((u): u is string => typeof u === 'string' && u.length > 0)
    .map((url) => {
      if (url.startsWith('http://') || url.startsWith('https://')) return url;
      if (url.startsWith('/images/products/')) return url;
      if (url.startsWith('/images/')) {
        return url.replace('/images/', '/images/products/');
      }
      return '/images/products/organic-fertilizer.svg';
    });
  if (mapped.length === 0) {
    return ['/images/products/organic-fertilizer.svg'];
  }
  return mapped;
}

export function mapOrderStatus(raw: string | null | undefined): OrderStatus {
  const up = (raw ?? 'PLACED').toUpperCase();
  if (up === 'DELIVERED' || up === 'COMPLETED') return 'Delivered';
  if (up === 'SHIPPED') return 'Shipped';
  if (up === 'PROCESSING' || up === 'PACKED') return 'Processing';
  if (up === 'CANCELLED' || up === 'REFUNDED') return 'Cancelled';
  return 'Placed';
}

export function toDbOrderStatus(status: OrderStatus): string {
  return status.toUpperCase();
}

export function mapCommissionStatus(raw: string | null | undefined): CommissionStatus {
  const up = (raw ?? 'APPROVED').toUpperCase();
  if (up === 'APPROVED' || up === 'CREDITED' || up === 'PAID') return 'Credited';
  if (up === 'ON_HOLD' || up === 'HOLD') return 'On Hold';
  if (up === 'REVERSED') return 'Reversed';
  return 'Pending';
}

export function mapWithdrawalStatus(raw: string | null | undefined): WithdrawalStatus {
  const up = (raw ?? 'PENDING').toUpperCase();
  if (up === 'PAID') return 'Paid';
  if (up === 'APPROVED') return 'Approved';
  if (up === 'REJECTED') return 'Rejected';
  return 'Pending';
}

export function mapAgentStatus(raw: string | null | undefined): AgentStatus {
  return (raw ?? 'ACTIVE').toUpperCase() === 'SUSPENDED' ? 'Suspended' : 'Active';
}

export interface DbProductRow {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string | null;
  categorySlug: string | null;
  price: number;
  mrp: number;
  stock: number;
  rating: number;
  reviewCount: number;
  description: string;
  highlightsJson: string | null;
  imagesJson: string | null;
  commissionOverrideJson: string | null;
  status: string;
  featured: number;
}

export function mapProductRow(row: DbProductRow): Product {
  const images = normalizeProductImages(row.imagesJson);
  const highlights = safeJsonParse<string[]>(row.highlightsJson, [
    'Certified agricultural quality',
    'High crop performance',
    'Direct farm delivery',
  ]);
  const overrideObj = safeJsonParse<{ percent?: number; l1?: number } | null>(
    row.commissionOverrideJson,
    null
  );
  const price = Number(row.price) || 0;
  const mrp = Math.max(price, Number(row.mrp) || price);
  const discountPercent = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const rc = Number(row.reviewCount) || 0;
  const reviewLabel =
    rc >= 1000 ? `${(rc / 1000).toFixed(1)}k reviews` : `${rc} reviews`;

  // Extract unit hint from product name (e.g. "250 ml", "100 GM") if present
  const unitMatch = row.name.match(/\b(\d+\s*(?:gm|g|kg|ml|l|ltr|litre|pcs|pack))\b/i);
  const unit = unitMatch ? unitMatch[1].toUpperCase() : 'Standard Pack';

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.categorySlug ?? 'bio-product',
    categoryName: row.categoryName ?? 'Agri Input',
    price,
    mrp,
    discountPercent,
    rating: Number(row.rating) || 4.6,
    reviewCount: rc,
    reviewLabel,
    stock: Number(row.stock) || 0,
    unit,
    shortDescription:
      row.description.length > 140
        ? row.description.slice(0, 137) + '...'
        : row.description,
    description: row.description,
    highlights: highlights.slice(0, 4),
    images:
      images.length >= 3
        ? images
        : [
            images[0],
            '/images/products/organic-fertilizer-2.svg',
            '/images/products/organic-fertilizer-3.svg',
          ],
    popular: Boolean(row.featured),
    isNew: Boolean(row.featured),
    commissionOverridePercent: overrideObj?.percent ?? overrideObj?.l1,
    specs: [
      { label: 'Category', value: row.categoryName ?? 'Agri Input' },
      { label: 'Pack Size', value: unit },
      { label: 'Available Stock', value: `${Number(row.stock) || 0} units` },
      { label: 'MRP', value: `₹${mrp}` },
      { label: 'Catalog Status', value: row.status },
    ],
    reviews: [],
  };
}
