import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db, generateId } from '@/lib/db';
import {
  formatDbDate,
  formatDbDateTime,
  mapOrderStatus,
  normalizeProductImages,
  safeJsonParse,
  toDbOrderStatus,
} from '@/lib/dbMappers';
import type { Order, OrderStatus, OrderTimelineStep } from '@/types';

export const dynamic = 'force-dynamic';

interface OrderRow extends RowDataPacket {
  id: string;
  orderNo: string;
  userId: string;
  customerName: string | null;
  customerMobile: string | null;
  agentCode: string | null;
  status: string;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  commissionableAmt: number;
  paymentMethod: string;
  paymentStatus: string;
  addressJson: string;
  createdAt: Date;
}

interface OrderItemRow extends RowDataPacket {
  orderId: string;
  productId: string;
  qty: number;
  price: number;
  productName: string | null;
  productSlug: string | null;
  imagesJson: string | null;
}

interface UserRow extends RowDataPacket {
  id: string;
}

interface SiteSettingRow extends RowDataPacket {
  key: string;
  valueJson: string;
}

interface AncestorRow extends RowDataPacket {
  ancestorId: string;
  depth: number;
  agentId: string;
  agentStatus: string;
}

interface CommRuleRow extends RowDataPacket {
  level: number;
  enabled: number;
  valueType: string;
  value: number;
}

interface LedgerBalRow extends RowDataPacket {
  balanceAfter: number;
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

function mapOrders(rows: OrderRow[], itemRows: OrderItemRow[]): Order[] {
  const itemsByOrder = new Map<string, Order['items']>();
  for (const it of itemRows) {
    const imgs = normalizeProductImages(it.imagesJson);
    const list = itemsByOrder.get(it.orderId) ?? [];
    list.push({
      productId: it.productId,
      slug: it.productSlug ?? 'organic-fertilizer',
      name: it.productName ?? 'Agri Product',
      image: imgs[0],
      price: Number(it.price) || 0,
      quantity: Number(it.qty) || 1,
    });
    itemsByOrder.set(it.orderId, list);
  }

  return rows.map((r) => {
    const status = mapOrderStatus(r.status);
    const addr = safeJsonParse<{
      name?: string;
      mobile?: string;
      addressLine?: string;
      city?: string;
      state?: string;
      pincode?: string;
    }>(r.addressJson, {});
    const shippingAddress = [addr.name, addr.addressLine, addr.city, addr.state, addr.pincode]
      .filter(Boolean)
      .join(', ');
    const items = itemsByOrder.get(r.id) ?? [];
    const itemCount = items.reduce((s, i) => s + i.quantity, 0);

    return {
      id: r.id,
      orderNo: r.orderNo,
      customerName: addr.name || r.customerName || 'Customer',
      customerMobile: addr.mobile || r.customerMobile || '',
      date: formatDbDate(r.createdAt),
      status,
      items,
      itemCount,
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
      shippingAddress: shippingAddress || 'Pune, Maharashtra – 411001',
      timeline: buildTimeline(status, r.createdAt),
      agentCode: r.agentCode ?? undefined,
    };
  });
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    const where =
      status && status !== 'All' ? 'WHERE UPPER(o.status) = ?' : '';
    const params =
      status && status !== 'All' ? [status.toUpperCase()] : [];

    const [rows] = await db.query<OrderRow[]>(
      `SELECT o.id, o.orderNo, o.userId, o.status, o.subtotal, o.tax,
              o.shipping, o.discount, o.total, o.commissionableAmt,
              o.paymentMethod, o.paymentStatus, o.addressJson, o.createdAt,
              u.name AS customerName, u.mobile AS customerMobile,
              (SELECT a.referralCode FROM Agent a WHERE a.userId = COALESCE(u.referrerId, u.id) LIMIT 1) AS agentCode
       FROM \`Order\` o
       LEFT JOIN User u ON u.id = o.userId
       ${where}
       ORDER BY o.createdAt DESC`,
      params
    );

    if (!rows.length) return NextResponse.json([]);

    const orderIds = rows.map((r) => r.id);
    const placeholders = orderIds.map(() => '?').join(',');
    const [itemRows] = await db.query<OrderItemRow[]>(
      `SELECT oi.orderId, oi.productId, oi.qty, oi.price,
              p.name AS productName, p.slug AS productSlug, p.imagesJson
       FROM OrderItem oi
       LEFT JOIN Product p ON p.id = oi.productId
       WHERE oi.orderId IN (${placeholders})`,
      orderIds
    );

    return NextResponse.json(mapOrders(rows, itemRows));
  } catch (err) {
    console.error('GET /api/orders error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load orders' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const conn = await db.getConnection();
  try {
    const body = await req.json();
    await conn.beginTransaction();

    // Resolve default user (Divya Davane) from existing User table
    const [users] = await conn.query<UserRow[]>(
      `SELECT id FROM User WHERE email = 'divya@gmail.com' OR role = 'AGENT' LIMIT 1`
    );
    const userId = users[0]?.id;
    if (!userId) {
      throw new Error('No user record found in database');
    }

    const orderId = generateId('ord');
    const orderNo = `ANX${Math.floor(2000 + Math.random() * 7999)}`;
    const now = new Date();
    const subtotal = Number(body.subtotal) || 0;
    const tax = Number(body.gst) || 0;
    const shipping = Number(body.deliveryFee) || 0;
    const discount = Number(body.discount) || 0;
    const total = Number(body.total) || subtotal + tax + shipping - discount;
    const commissionableAmt = Math.max(0, subtotal - discount);
    const paymentMethod = body.paymentMethod === 'cod' ? 'COD' : 'UPI';
    const paymentStatus = paymentMethod === 'UPI' ? 'PAID' : 'PENDING';
    const addressJson = JSON.stringify({
      name: body.customerName ?? 'Divya Davane',
      mobile: body.customerMobile ?? '9823456789',
      addressLine: body.shippingAddress ?? 'Pune, Maharashtra – 411001',
    });

    await conn.execute(
      `INSERT INTO \`Order\`
        (id, orderNo, userId, status, subtotal, tax, shipping, discount, total,
         commissionableAmt, paymentMethod, paymentStatus, addressJson, createdAt, updatedAt)
       VALUES (?, ?, ?, 'PLACED', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderId,
        orderNo,
        userId,
        subtotal,
        tax,
        shipping,
        discount,
        total,
        commissionableAmt,
        paymentMethod,
        paymentStatus,
        addressJson,
        now,
        now,
      ]
    );

    const items = Array.isArray(body.items) ? body.items : [];
    for (const item of items) {
      // Ensure productId exists in Product table
      const [prodCheck] = await conn.query<UserRow[]>(
        `SELECT id FROM Product WHERE id = ? OR slug = ? LIMIT 1`,
        [item.productId ?? '', item.slug ?? '']
      );
      const validProductId = prodCheck[0]?.id;
      if (!validProductId) continue;

      const qty = Number(item.quantity) || 1;
      const price = Number(item.price) || 0;
      await conn.execute(
        `INSERT INTO OrderItem (id, orderId, productId, qty, price, commissionableAmt)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [generateId('oit'), orderId, validProductId, qty, price, qty * price]
      );
      await conn.execute(
        `UPDATE Product SET stock = GREATEST(0, stock - ?), updatedAt = ? WHERE id = ?`,
        [qty, now, validProductId]
      );
    }

    await conn.commit();

    const [createdRows] = await db.query<OrderRow[]>(
      `SELECT o.*, u.name AS customerName, u.mobile AS customerMobile, NULL AS agentCode
       FROM \`Order\` o LEFT JOIN User u ON u.id = o.userId
       WHERE o.id = ? LIMIT 1`,
      [orderId]
    );
    const [createdItems] = await db.query<OrderItemRow[]>(
      `SELECT oi.orderId, oi.productId, oi.qty, oi.price,
              p.name AS productName, p.slug AS productSlug, p.imagesJson
       FROM OrderItem oi LEFT JOIN Product p ON p.id = oi.productId
       WHERE oi.orderId = ?`,
      [orderId]
    );

    return NextResponse.json(mapOrders(createdRows, createdItems)[0], { status: 201 });
  } catch (err) {
    await conn.rollback();
    console.error('POST /api/orders error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to place order' } },
      { status: 500 }
    );
  } finally {
    conn.release();
  }
}

export async function PATCH(req: NextRequest) {
  const conn = await db.getConnection();
  try {
    const { orderId, status } = (await req.json()) as {
      orderId: string;
      status: OrderStatus;
    };
    const dbStatus = toDbOrderStatus(status);
    const now = new Date();

    await conn.beginTransaction();

    await conn.execute(
      `UPDATE \`Order\` SET status = ?, updatedAt = ? WHERE id = ?`,
      [dbStatus, now, orderId]
    );

    // Check if new status is in trigger_statuses and run idempotent commission engine
    const [settingRows] = await conn.query<SiteSettingRow[]>(
      `SELECT \`key\`, valueJson FROM SiteSetting WHERE \`key\` = 'trigger_statuses'`
    );
    const triggers = safeJsonParse<string[]>(settingRows[0]?.valueJson, ['DELIVERED']).map(
      (s) => s.toUpperCase()
    );

    if (triggers.includes(dbStatus)) {
      const [existingComm] = await conn.query<UserRow[]>(
        `SELECT id FROM CommissionTransaction WHERE orderId = ? AND type = 'ORDER' LIMIT 1`,
        [orderId]
      );
      if (existingComm.length === 0) {
        const [ordRows] = await conn.query<OrderRow[]>(
          `SELECT id, userId, commissionableAmt FROM \`Order\` WHERE id = ? LIMIT 1`,
          [orderId]
        );
        const ord = ordRows[0];
        if (ord && ord.commissionableAmt > 0) {
          const [ancestors] = await conn.query<AncestorRow[]>(
            `SELECT ac.ancestorId, ac.depth, a.id AS agentId, a.status AS agentStatus
             FROM AgentClosure ac
             INNER JOIN Agent a ON a.userId = ac.ancestorId
             WHERE ac.descendantId = ? AND ac.depth BETWEEN 1 AND 10
             ORDER BY ac.depth ASC`,
            [ord.userId]
          );
          const [rules] = await conn.query<CommRuleRow[]>(
            `SELECT level, enabled, valueType, value FROM CommissionSetting WHERE type = 'ORDER'`
          );
          const ruleMap = new Map(rules.map((r) => [r.level, r]));

          for (const anc of ancestors) {
            if (anc.agentStatus.toUpperCase() !== 'ACTIVE') continue;
            const rule = ruleMap.get(anc.depth);
            if (!rule || !rule.enabled) continue;
            const amount =
              rule.valueType.toUpperCase() === 'PERCENT'
                ? Math.round((ord.commissionableAmt * rule.value) / 100)
                : Number(rule.value);
            if (amount <= 0) continue;

            const commId = generateId('cmt');
            const rateSnap =
              rule.valueType.toUpperCase() === 'PERCENT'
                ? `${rule.value}%`
                : `₹${rule.value}`;

            await conn.execute(
              `INSERT INTO CommissionTransaction
                (id, type, beneficiaryAgentId, sourceUserId, orderId, level,
                 baseAmount, rateSnapshot, amount, status, createdAt)
               VALUES (?, 'ORDER', ?, ?, ?, ?, ?, ?, ?, 'APPROVED', ?)`,
              [
                commId,
                anc.agentId,
                ord.userId,
                ord.id,
                anc.depth,
                ord.commissionableAmt,
                rateSnap,
                amount,
                now,
              ]
            );

            const [lastBal] = await conn.query<LedgerBalRow[]>(
              `SELECT balanceAfter FROM WalletLedger WHERE agentId = ? ORDER BY createdAt DESC LIMIT 1`,
              [anc.agentId]
            );
            const nextBal = (Number(lastBal[0]?.balanceAfter) || 0) + amount;

            await conn.execute(
              `INSERT INTO WalletLedger
                (id, agentId, entryType, amount, balanceAfter, refType, refId, note, createdAt)
               VALUES (?, ?, 'COMMISSION_CREDIT', ?, ?, 'ORDER', ?, ?, ?)`,
              [
                generateId('wlg'),
                anc.agentId,
                amount,
                nextBal,
                commId,
                `L${anc.depth} Order Commission (${rateSnap})`,
                now,
              ]
            );
          }
        }
      }
    }

    await conn.commit();

    const [updatedRows] = await db.query<OrderRow[]>(
      `SELECT o.*, u.name AS customerName, u.mobile AS customerMobile, NULL AS agentCode
       FROM \`Order\` o LEFT JOIN User u ON u.id = o.userId
       WHERE o.id = ? LIMIT 1`,
      [orderId]
    );
    const [updatedItems] = await db.query<OrderItemRow[]>(
      `SELECT oi.orderId, oi.productId, oi.qty, oi.price,
              p.name AS productName, p.slug AS productSlug, p.imagesJson
       FROM OrderItem oi LEFT JOIN Product p ON p.id = oi.productId
       WHERE oi.orderId = ?`,
      [orderId]
    );

    return NextResponse.json(mapOrders(updatedRows, updatedItems)[0]);
  } catch (err) {
    await conn.rollback();
    console.error('PATCH /api/orders error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to update order status' } },
      { status: 500 }
    );
  } finally {
    conn.release();
  }
}
