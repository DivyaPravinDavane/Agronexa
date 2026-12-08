import { NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db } from '@/lib/db';
import { formatDbDate } from '@/lib/dbMappers';

export const dynamic = 'force-dynamic';

interface NotifRow extends RowDataPacket {
  id: string;
  title: string;
  body: string;
  readAt: Date | null;
  createdAt: Date;
}

interface LedgerFallbackRow extends RowDataPacket {
  id: string;
  entryType: string;
  amount: number;
  note: string | null;
  createdAt: Date;
}

export async function GET() {
  try {
    const [rows] = await db.query<NotifRow[]>(
      `SELECT id, title, body, readAt, createdAt
       FROM Notification
       ORDER BY createdAt DESC
       LIMIT 10`
    );

    if (rows.length > 0) {
      return NextResponse.json(
        rows.map((r) => ({
          id: r.id,
          title: r.title,
          body: r.body,
          time: formatDbDate(r.createdAt),
          read: Boolean(r.readAt),
          type: 'commission' as const,
        }))
      );
    }

    // Derive live notifications from recent WalletLedger entries if Notification table is empty
    const [ledger] = await db.query<LedgerFallbackRow[]>(
      `SELECT id, entryType, amount, note, createdAt
       FROM WalletLedger
       ORDER BY createdAt DESC
       LIMIT 4`
    );

    return NextResponse.json(
      ledger.map((l, idx) => ({
        id: l.id,
        title:
          Number(l.amount) >= 0
            ? `₹${Math.round(Number(l.amount))} Commission Credited`
            : `₹${Math.round(Math.abs(Number(l.amount)))} Withdrawal Update`,
        body: l.note || l.entryType.replace(/_/g, ' '),
        time: formatDbDate(l.createdAt),
        read: idx >= 2,
        type: Number(l.amount) >= 0 ? ('commission' as const) : ('withdrawal' as const),
      }))
    );
  } catch (err) {
    console.error('GET /api/notifications error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load notifications' } },
      { status: 500 }
    );
  }
}

export async function PATCH() {
  try {
    await db.execute(
      `UPDATE Notification SET readAt = NOW() WHERE readAt IS NULL`
    );
    return GET();
  } catch (err) {
    console.error('PATCH /api/notifications error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to update notifications' } },
      { status: 500 }
    );
  }
}
