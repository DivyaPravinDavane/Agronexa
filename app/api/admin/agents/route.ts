import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db, generateId } from '@/lib/db';
import { formatDbDate, mapAgentStatus } from '@/lib/dbMappers';

export const dynamic = 'force-dynamic';

interface AgentRow extends RowDataPacket {
  id: string;
  userId: string;
  name: string;
  mobile: string;
  email: string | null;
  code: string;
  city: string | null;
  state: string | null;
  status: string;
  payoutUpi: string | null;
  joinedAt: Date;
  referrerName: string | null;
  referrerCode: string | null;
  level1Count: number;
  totalDownlines: number;
  totalEarnings: number;
  availableBalance: number;
  personalOrders: number;
}

interface LookupRow extends RowDataPacket {
  id: string;
  userId?: string;
  status?: string;
  referrerId?: string | null;
  referralCode?: string;
}

export async function GET() {
  try {
    const [rows] = await db.query<AgentRow[]>(
      `SELECT a.id, u.id AS userId, u.name, u.mobile, u.email, a.referralCode AS code,
              u.city, u.state, a.status, a.payoutUpi, a.joinedAt,
              ru.name AS referrerName, ra.referralCode AS referrerCode,
              (SELECT COUNT(*) FROM AgentClosure ac WHERE ac.ancestorId = u.id AND ac.depth = 1) AS level1Count,
              (SELECT COUNT(*) FROM AgentClosure ac WHERE ac.ancestorId = u.id AND ac.depth >= 1) AS totalDownlines,
              (SELECT COALESCE(SUM(ct.amount), 0) FROM CommissionTransaction ct WHERE ct.beneficiaryAgentId = a.id AND UPPER(ct.status) != 'REVERSED') AS totalEarnings,
              (SELECT COALESCE(SUM(wl.amount), 0) FROM WalletLedger wl WHERE wl.agentId = a.id) AS availableBalance,
              (SELECT COUNT(*) FROM \`Order\` o WHERE o.userId = u.id) AS personalOrders
       FROM Agent a
       INNER JOIN User u ON u.id = a.userId
       LEFT JOIN User ru ON ru.id = u.referrerId
       LEFT JOIN Agent ra ON ra.userId = u.referrerId
       ORDER BY totalEarnings DESC, a.joinedAt ASC`
    );

    return NextResponse.json(
      rows.map((a) => ({
        id: a.id,
        name: a.name,
        mobile: a.mobile.startsWith('+') ? a.mobile : `+91 ${a.mobile}`,
        email: a.email ?? '',
        code: a.code,
        city: a.city ?? 'Pune',
        state: a.state ?? 'Maharashtra',
        status: mapAgentStatus(a.status),
        referrerName: a.referrerName ?? 'Agronexa Direct',
        referrerCode: a.referrerCode ?? 'ROOT',
        level1Count: Number(a.level1Count) || 0,
        totalDownlines: Number(a.totalDownlines) || 0,
        totalEarnings: Number(a.totalEarnings) || 0,
        availableBalance: Math.max(0, Number(a.availableBalance) || 0),
        personalOrders: Number(a.personalOrders) || 0,
        joinedDate: formatDbDate(a.joinedAt),
        payoutUpi: a.payoutUpi ?? '',
      }))
    );
  } catch (err) {
    console.error('GET /api/admin/agents error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load agents' } },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, newReferrerCode, reason } = body as {
      id: string;
      status?: 'Active' | 'Suspended';
      newReferrerCode?: string;
      reason?: string;
    };

    const [adminRows] = await db.query<LookupRow[]>(
      `SELECT id FROM User WHERE UPPER(role) IN ('SUPER_ADMIN', 'ADMIN') LIMIT 1`
    );
    const actorId = adminRows[0]?.id;

    const [targetRows] = await db.query<LookupRow[]>(
      `SELECT a.id, a.userId, a.status, a.referralCode, u.referrerId
       FROM Agent a INNER JOIN User u ON u.id = a.userId
       WHERE a.id = ? LIMIT 1`,
      [id]
    );
    const target = targetRows[0];
    if (!target) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Agent not found' } },
        { status: 404 }
      );
    }

    const now = new Date();

    if (status) {
      const dbStatus = status.toUpperCase();
      await db.execute(
        `UPDATE Agent SET status = ?, updatedAt = ? WHERE id = ?`,
        [dbStatus, now, id]
      );
      if (actorId) {
        await db.execute(
          `INSERT INTO AuditLog (id, actorId, action, entityType, entityId, beforeJson, afterJson, createdAt)
           VALUES (?, ?, 'AGENT_STATUS_UPDATED', 'Agent', ?, ?, ?, ?)`,
          [
            generateId('aud'),
            actorId,
            target.referralCode ?? id,
            JSON.stringify({ status: target.status }),
            JSON.stringify({ status: dbStatus }),
            now,
          ]
        );
      }
    }

    if (newReferrerCode) {
      const [refRows] = await db.query<LookupRow[]>(
        `SELECT userId AS id, referralCode FROM Agent WHERE UPPER(referralCode) = UPPER(?) LIMIT 1`,
        [newReferrerCode.trim()]
      );
      if (!refRows.length) {
        return NextResponse.json(
          { error: { code: 'NOT_FOUND', message: `Referrer code ${newReferrerCode} not found` } },
          { status: 404 }
        );
      }
      const newRefUserId = refRows[0].id;
      if (newRefUserId === target.userId) {
        return NextResponse.json(
          { error: { code: 'INVALID', message: 'Self-referral is not allowed' } },
          { status: 400 }
        );
      }

      await db.execute(
        `UPDATE User SET referrerId = ?, updatedAt = ? WHERE id = ?`,
        [newRefUserId, now, target.userId ?? '']
      );
      if (actorId) {
        await db.execute(
          `INSERT INTO AuditLog (id, actorId, action, entityType, entityId, beforeJson, afterJson, createdAt)
           VALUES (?, ?, 'REFERRER_REASSIGNED', 'Agent', ?, ?, ?, ?)`,
          [
            generateId('aud'),
            actorId,
            target.referralCode ?? id,
            JSON.stringify({ referrerId: target.referrerId ?? null }),
            JSON.stringify({ newReferrerCode: refRows[0].referralCode, reason: reason ?? '' }),
            now,
          ]
        );
      }
    }

    const res = await GET();
    const list = await res.json();
    const updated = Array.isArray(list) ? list.find((a) => a.id === id) : null;
    return NextResponse.json(updated ?? { ok: true });
  } catch (err) {
    console.error('PATCH /api/admin/agents error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to update agent' } },
      { status: 500 }
    );
  }
}
