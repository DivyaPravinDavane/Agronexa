import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db } from '@/lib/db';
import {
  formatDbDate,
  formatDbDateTime,
  mapAgentStatus,
  mapCommissionStatus,
  mapWithdrawalStatus,
  safeJsonParse,
} from '@/lib/dbMappers';
import { maskMobile } from '@/lib/format';

export const dynamic = 'force-dynamic';

interface AgentDetailRow extends RowDataPacket {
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

interface DownlineRow extends RowDataPacket {
  userId: string;
  name: string;
  mobile: string;
  referrerId: string | null;
  city: string | null;
  state: string | null;
  depth: number;
  referralCode: string | null;
  agentStatus: string | null;
  joinedAt: Date;
  personalOrders: number;
  earningsForYou: number;
}

interface CommRow extends RowDataPacket {
  id: string;
  type: string;
  level: number;
  baseAmount: number;
  rateSnapshot: string;
  amount: number;
  status: string;
  createdAt: Date;
  sourceUserName: string | null;
  orderNo: string | null;
}

interface WdRow extends RowDataPacket {
  id: string;
  agentId: string;
  amount: number;
  fee: number;
  netAmount: number;
  method: string;
  status: string;
  payoutSnapshotJson: string;
  txnReference: string | null;
  remarks: string | null;
  requestedAt: Date;
}

interface AuditRow extends RowDataPacket {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  beforeJson: string | null;
  afterJson: string | null;
  createdAt: Date;
  actorName: string | null;
  actorRole: string | null;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = decodeURIComponent(params.id);
    const [rows] = await db.query<AgentDetailRow[]>(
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
       WHERE a.id = ? OR a.referralCode = ?
       LIMIT 1`,
      [id, id]
    );

    if (!rows.length) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Agent not found' } },
        { status: 404 }
      );
    }
    const a = rows[0];

    const [downlines] = await db.query<DownlineRow[]>(
      `SELECT u.id AS userId, u.name, u.mobile, u.referrerId, u.city, u.state,
              ac.depth, da.referralCode, COALESCE(da.status, u.status) AS agentStatus,
              COALESCE(da.joinedAt, u.createdAt) AS joinedAt,
              (SELECT COUNT(*) FROM \`Order\` o WHERE o.userId = u.id) AS personalOrders,
              (SELECT COALESCE(SUM(ct.amount), 0) FROM CommissionTransaction ct WHERE ct.beneficiaryAgentId = ? AND ct.sourceUserId = u.id) AS earningsForYou
       FROM AgentClosure ac
       INNER JOIN User u ON u.id = ac.descendantId
       LEFT JOIN Agent da ON da.userId = u.id
       WHERE ac.ancestorId = ? AND ac.depth BETWEEN 1 AND 10
       ORDER BY ac.depth ASC`,
      [a.id, a.userId]
    );

    const [commissions] = await db.query<CommRow[]>(
      `SELECT ct.id, ct.type, ct.level, ct.baseAmount, ct.rateSnapshot, ct.amount,
              ct.status, ct.createdAt, su.name AS sourceUserName, o.orderNo
       FROM CommissionTransaction ct
       LEFT JOIN User su ON su.id = ct.sourceUserId
       LEFT JOIN \`Order\` o ON o.id = ct.orderId
       WHERE ct.beneficiaryAgentId = ?
       ORDER BY ct.createdAt DESC`,
      [a.id]
    );

    const [withdrawals] = await db.query<WdRow[]>(
      `SELECT id, agentId, amount, fee, netAmount, method, status, payoutSnapshotJson,
              txnReference, remarks, requestedAt
       FROM Withdrawal
       WHERE agentId = ?
       ORDER BY requestedAt DESC`,
      [a.id]
    );

    const [auditRows] = await db.query<AuditRow[]>(
      `SELECT al.id, al.action, al.entityType, al.entityId, al.beforeJson, al.afterJson,
              al.createdAt, u.name AS actorName, u.role AS actorRole
       FROM AuditLog al
       LEFT JOIN User u ON u.id = al.actorId
       ORDER BY al.createdAt DESC
       LIMIT 10`
    );

    return NextResponse.json({
      agent: {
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
      },
      downlines: downlines.map((d) => ({
        id: d.userId,
        name: d.name,
        code: d.referralCode ?? `USR-${d.userId.slice(-5).toUpperCase()}`,
        maskedMobile: maskMobile(d.mobile),
        level: Number(d.depth),
        parentId: d.referrerId,
        joinedDate: formatDbDate(d.joinedAt),
        status: mapAgentStatus(d.agentStatus),
        personalOrders: Number(d.personalOrders) || 0,
        earningsForYou: Number(d.earningsForYou) || 0,
        totalDownlines: 0,
        city: [d.city, d.state].filter(Boolean).join(', ') || 'Maharashtra',
        hasChildren: false,
      })),
      commissions: commissions.map((c) => {
        const isOrd = c.type.toUpperCase() === 'ORDER';
        return {
          id: c.id,
          date: formatDbDate(c.createdAt),
          type: isOrd ? 'order' : 'registration',
          typeLabel: isOrd ? 'Order Commission' : 'Registration Bonus',
          amount: Number(c.amount) || 0,
          status: mapCommissionStatus(c.status),
          level: Number(c.level),
          orderNo: c.orderNo ?? undefined,
          sourceUser: c.sourceUserName ?? 'Downline',
          baseAmount: Number(c.baseAmount) || 0,
          rateUsed: c.rateSnapshot,
        };
      }),
      withdrawals: withdrawals.map((w) => {
        const snap = safeJsonParse<{ upi?: string }>(w.payoutSnapshotJson, {});
        return {
          id: w.id,
          agentId: w.agentId,
          agentName: a.name,
          agentCode: a.code,
          date: formatDbDate(w.requestedAt),
          amount: Number(w.amount) || 0,
          fee: Number(w.fee) || 0,
          netAmount: Number(w.netAmount) || 0,
          status: mapWithdrawalStatus(w.status),
          payoutMethod: snap.upi ? `UPI: ${snap.upi}` : w.method,
          txnReference: w.txnReference ?? undefined,
          remarks: w.remarks ?? undefined,
        };
      }),
      activity: auditRows.map((al) => ({
        id: al.id,
        timestamp: formatDbDateTime(al.createdAt),
        actor: al.actorName ?? 'Admin',
        actorRole: al.actorRole ?? 'SUPER_ADMIN',
        action: al.action,
        entityType: al.entityType,
        entityId: al.entityId,
        before: safeJsonParse(al.beforeJson, {}),
        after: safeJsonParse(al.afterJson, {}),
      })),
    });
  } catch (err) {
    console.error('GET /api/admin/agents/[id] error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load agent detail' } },
      { status: 500 }
    );
  }
}
