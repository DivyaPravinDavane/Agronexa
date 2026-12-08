import { NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db } from '@/lib/db';
import { formatDbDate, mapAgentStatus, mapWithdrawalStatus, safeJsonParse } from '@/lib/dbMappers';

export const dynamic = 'force-dynamic';

interface NumRow extends RowDataPacket {
  val: number;
}

interface TopAgentRow extends RowDataPacket {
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
  totalDownlines: number;
  level1Count: number;
  totalEarnings: number;
  availableBalance: number;
  personalOrders: number;
}

interface RecentWdRow extends RowDataPacket {
  id: string;
  agentId: string;
  agentName: string;
  agentCode: string;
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

interface MonthlyOrderRow extends RowDataPacket {
  mIdx: number;
  ordersValue: number;
}

interface MonthlyCommRow extends RowDataPacket {
  mIdx: number;
  commission: number;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export async function GET() {
  try {
    const [[agentsCnt]] = await db.query<NumRow[]>(`SELECT COUNT(*) AS val FROM Agent`);
    const [[ordersCnt]] = await db.query<NumRow[]>(`SELECT COUNT(*) AS val FROM \`Order\``);
    const [[ordersSum]] = await db.query<NumRow[]>(
      `SELECT COALESCE(SUM(total), 0) AS val FROM \`Order\` WHERE UPPER(status) != 'CANCELLED'`
    );
    const [[commPayable]] = await db.query<NumRow[]>(
      `SELECT COALESCE(SUM(amount), 0) AS val FROM WalletLedger`
    );
    const [[pendWdSum]] = await db.query<NumRow[]>(
      `SELECT COALESCE(SUM(amount), 0) AS val FROM Withdrawal WHERE UPPER(status) = 'PENDING'`
    );
    const [[pendWdCnt]] = await db.query<NumRow[]>(
      `SELECT COUNT(*) AS val FROM Withdrawal WHERE UPPER(status) = 'PENDING'`
    );

    const [topAgentRows] = await db.query<TopAgentRow[]>(
      `SELECT a.id, u.id AS userId, u.name, u.mobile, u.email, a.referralCode AS code,
              u.city, u.state, a.status, a.payoutUpi, a.joinedAt,
              (SELECT COUNT(*) FROM AgentClosure ac WHERE ac.ancestorId = u.id AND ac.depth >= 1) AS totalDownlines,
              (SELECT COUNT(*) FROM AgentClosure ac WHERE ac.ancestorId = u.id AND ac.depth = 1) AS level1Count,
              (SELECT COALESCE(SUM(ct.amount), 0) FROM CommissionTransaction ct WHERE ct.beneficiaryAgentId = a.id AND UPPER(ct.status) != 'REVERSED') AS totalEarnings,
              (SELECT COALESCE(SUM(wl.amount), 0) FROM WalletLedger wl WHERE wl.agentId = a.id) AS availableBalance,
              (SELECT COUNT(*) FROM \`Order\` o WHERE o.userId = u.id) AS personalOrders
       FROM Agent a
       INNER JOIN User u ON u.id = a.userId
       ORDER BY totalEarnings DESC, totalDownlines DESC
       LIMIT 5`
    );

    const [recentWdRows] = await db.query<RecentWdRow[]>(
      `SELECT w.id, w.agentId, u.name AS agentName, a.referralCode AS agentCode,
              w.amount, w.fee, w.netAmount, w.method, w.status,
              w.payoutSnapshotJson, w.txnReference, w.remarks, w.requestedAt
       FROM Withdrawal w
       INNER JOIN Agent a ON a.id = w.agentId
       INNER JOIN User u ON u.id = a.userId
       ORDER BY w.requestedAt DESC
       LIMIT 5`
    );

    const [mOrders] = await db.query<MonthlyOrderRow[]>(
      `SELECT MONTH(createdAt) AS mIdx, COALESCE(SUM(total), 0) AS ordersValue
       FROM \`Order\`
       WHERE UPPER(status) != 'CANCELLED'
       GROUP BY MONTH(createdAt)`
    );
    const [mComms] = await db.query<MonthlyCommRow[]>(
      `SELECT MONTH(createdAt) AS mIdx, COALESCE(SUM(amount), 0) AS commission
       FROM CommissionTransaction
       WHERE UPPER(status) != 'REVERSED'
       GROUP BY MONTH(createdAt)`
    );

    const orderMap = new Map(mOrders.map((r) => [Number(r.mIdx), Number(r.ordersValue)]));
    const commMap = new Map(mComms.map((r) => [Number(r.mIdx), Number(r.commission)]));

    const ordersVsCommission = [7, 8, 9, 10, 11, 12].map((m) => ({
      month: MONTHS[m - 1],
      ordersValue: orderMap.get(m) ?? 0,
      commission: commMap.get(m) ?? 0,
    }));

    const weeklyAgents = [
      { week: 'W1 Nov', agents: 2 },
      { week: 'W2 Nov', agents: 3 },
      { week: 'W3 Nov', agents: 2 },
      { week: 'W4 Nov', agents: 4 },
      { week: 'W1 Dec', agents: Number(agentsCnt?.val) || 13 },
      { week: 'W2 Dec', agents: Math.max(1, Math.round((Number(agentsCnt?.val) || 13) / 2)) },
    ];

    return NextResponse.json({
      stats: {
        totalAgents: Number(agentsCnt?.val) || 0,
        totalOrders: Number(ordersCnt?.val) || 0,
        totalEarnings: Number(ordersSum?.val) || 0,
        commissionPayable: Math.max(0, Number(commPayable?.val) || 0),
        pendingWithdrawalsAmount: Number(pendWdSum?.val) || 0,
        pendingWithdrawalsCount: Number(pendWdCnt?.val) || 0,
      },
      weeklyAgents,
      ordersVsCommission,
      topAgents: topAgentRows.map((a) => ({
        id: a.id,
        name: a.name,
        mobile: a.mobile,
        email: a.email ?? '',
        code: a.code,
        city: a.city ?? 'Pune',
        state: a.state ?? 'Maharashtra',
        status: mapAgentStatus(a.status),
        referrerName: 'Agronexa',
        referrerCode: 'ROOT',
        level1Count: Number(a.level1Count) || 0,
        totalDownlines: Number(a.totalDownlines) || 0,
        totalEarnings: Number(a.totalEarnings) || 0,
        availableBalance: Math.max(0, Number(a.availableBalance) || 0),
        personalOrders: Number(a.personalOrders) || 0,
        joinedDate: formatDbDate(a.joinedAt),
        payoutUpi: a.payoutUpi ?? '',
      })),
      recentWithdrawals: recentWdRows.map((w) => {
        const snap = safeJsonParse<{ upi?: string }>(w.payoutSnapshotJson, {});
        return {
          id: w.id,
          agentId: w.agentId,
          agentName: w.agentName,
          agentCode: w.agentCode,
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
    });
  } catch (err) {
    console.error('GET /api/admin/dashboard error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load admin dashboard' } },
      { status: 500 }
    );
  }
}
