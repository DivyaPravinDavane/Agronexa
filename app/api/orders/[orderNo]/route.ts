import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db } from '@/lib/db';
import {
  formatDbDate,
  formatDbDateTime,
  mapOrderStatus,
  normalizeProductImages,
  safeJsonParse,
} from '@/lib/dbMappers';
import type { OrderStatus, OrderTimelineStep } from '@/types';

export const dynamic = 'force-dynamic';

interface OrderRow extends RowDataPacket {
  id: string;
  orderNo: string;
  userId: string;
  customerName: string | null;
  customerMobile: string | null;
  status: string;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  addressJson: string;
  createdAt: Date;
}

interface OrderItemRow extends RowDataPacket {
  productId: string;
  qty: number;
  price: number;
  productName: string | null;
  productSlug: string | null;
  imagesJson: string | null;
}

function buildTimeline(status: OrderStatus, createdAt: Date): OrderTimelineStep[] {
  const placedStr = formatDbDateTime(createdAt);
  if (status === 'Cancelled') {
    return [
      { label: 'Order Placed', date: placedStr, completed: true },
      { label: 'Cancelled', date: placedStr, completed: true, current: true },
    ];
  }
  const orderFlow: OrderStatus[] = ['Placed', 'Processing', 'Shipped', 'Delivered'];
  const idx = orderFlow.indexOf(status);
  return [
    { label: 'Order Placed', date: placedStr, completed: idx >= 0, current: idx === 0 },
    { label: 'Packed at Warehouse', completed: idx >= 1, current: idx === 1 },
    { label: 'Shipped', completed: idx >= 2, current: idx === 2 },
    { label: 'Out for Delivery', completed: idx >= 3 },
    { label: 'Delivered', completed: idx >= 3, current: idx === 3 },
  ];
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { orderNo: string } }
) {
  try {
    const orderNo = decodeURIComponent(params.orderNo);
    const [rows] = await db.query<OrderRow[]>(
      `SELECT o.*, u.name AS customerName, u.mobile AS customerMobile
       FROM \`Order\` o
       LEFT JOIN User u ON u.id = o.userId
       WHERE UPPER(o.orderNo) = UPPER(?) OR o.id = ?
       LIMIT 1`,
      [orderNo, orderNo]
    );

    if (!rows.length) {
      return NextResponse.json(null, { status: 404 });
    }
    const r = rows[0];
    const [items] = await db.query<OrderItemRow[]>(
      `SELECT oi.productId, oi.qty, oi.price,
              p.name AS productName, p.slug AS productSlug, p.imagesJson
       FROM OrderItem oi
       LEFT JOIN Product p ON p.id = oi.productId
       WHERE oi.orderId = ?`,
      [r.id]
    );

    const status = mapOrderStatus(r.status);
    const addr = safeJsonParse<{
      name?: string;
      mobile?: string;
      addressLine?: string;
      city?: string;
      state?: string;
      pincode?: string;
    }>(r.addressJson, {});

    const mappedItems = items.map((it) => ({
      productId: it.productId,
      slug: it.productSlug ?? 'organic-fertilizer',
      name: it.productName ?? 'Agri Product',
      image: normalizeProductImages(it.imagesJson)[0],
      price: Number(it.price) || 0,
      quantity: Number(it.qty) || 1,
    }));

    return NextResponse.json({
      id: r.id,
      orderNo: r.orderNo,
      customerName: addr.name || r.customerName || 'Customer',
      customerMobile: addr.mobile || r.customerMobile || '',
      date: formatDbDate(r.createdAt),
      status,
      items: mappedItems,
      itemCount: mappedItems.reduce((s, i) => s + i.quantity, 0),
      subtotal: Number(r.subtotal) || 0,
      deliveryFee: Number(r.shipping) || 0,
      gst: Number(r.tax) || 0,
      discount: Number(r.discount) || 0,
      total: Number(r.total) || 0,
      paymentMethod: r.paymentMethod?.toUpperCase() === 'COD' ? 'cod' : 'upi',
      paymentStatus:
        r.paymentStatus?.toUpperCase() === 'PAID'
          ? 'Paid'
          : r.paymentStatus?.toUpperCase() === 'REFUNDED'
          ? 'Refunded'
          : 'Pending',
      shippingAddress:
        [addr.name, addr.addressLine, addr.city, addr.state, addr.pincode]
          .filter(Boolean)
          .join(', ') || 'Pune, Maharashtra – 411001',
      timeline: buildTimeline(status, r.createdAt),
    });
  } catch (err) {
    console.error('GET /api/orders/[orderNo] error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load order' } },
      { status: 500 }
    );
  }
}
