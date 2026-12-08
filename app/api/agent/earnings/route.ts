import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db } from '@/lib/db';
import { formatDbDate, mapCommissionStatus } from '@/lib/dbMappers';
import type { CommissionTransaction, EarningsChartPoint, LevelBreakdown } from '@/types';

export const dynamic = 'force-dynamic';

interface AgentIdRow extends RowDataPacket {
  id: string;
}

interface CommTxnRow extends RowDataPacket {
  id: string;
  type: string;
  sourceUserName: string | null;
  orderNo: string | null;
  level: number;
  baseAmount: number;
  rateSnapshot: string;
  amount: number;
  status: string;
  createdAt: Date;
}

interface CommSettingRow extends RowDataPacket {
  level: number;
  valueType: string;
  value: number;
}

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const typeParam = (searchParams.get('type') ?? 'order').toUpperCase();
    const range = searchParams.get('range') ?? '6m';

    const [agentRows] = await db.query<AgentIdRow[]>(
      `SELECT a.id FROM Agent a
       INNER JOIN User u ON u.id = a.userId
       ORDER BY CASE WHEN u.email = 'divya@gmail.com' THEN 0 ELSE 1 END, a.joinedAt ASC
       LIMIT 1`
    );
    const agentId = agentRows[0]?.id;
    if (!agentId) {
      return NextResponse.json({
        totalEarnings: 0,
        typeTotal: 0,
        thisMonth: 0,
        overallThisMonth: 0,
        growthPercent: 0,
        breakdown: [],
        transactions: [],
        allTransactions: [],
        chartSeries: [],
      });
    }

    const [rows] = await db.query<CommTxnRow[]>(
      `SELECT ct.id, ct.type, ct.level, ct.baseAmount, ct.rateSnapshot,
              ct.amount, ct.status, ct.createdAt,
              u.name AS sourceUserName, o.orderNo
       FROM CommissionTransaction ct
       LEFT JOIN User u ON u.id = ct.sourceUserId
       LEFT JOIN \`Order\` o ON o.id = ct.orderId
       WHERE ct.beneficiaryAgentId = ?
       ORDER BY ct.createdAt DESC`,
      [agentId]
    );

    const [ruleRows] = await db.query<CommSettingRow[]>(
      `SELECT level, valueType, value FROM CommissionSetting WHERE UPPER(type) = ? ORDER BY level ASC`,
      [typeParam]
    );
    const rateMap = new Map(
      ruleRows.map((r) => [
        r.level,
        r.valueType.toUpperCase() === 'PERCENT' ? `${r.value}%` : `₹${r.value}`,
      ])
    );

    const allTransactions: CommissionTransaction[] = rows.map((r) => {
      const isOrder = r.type.toUpperCase() === 'ORDER';
      return {
        id: r.id,
        date: formatDbDate(r.createdAt),
        type: isOrder ? 'order' : 'registration',
        typeLabel: isOrder ? 'Order Commission' : 'Registration Bonus',
        amount: Number(r.amount) || 0,
        status: mapCommissionStatus(r.status),
        level: Number(r.level) || 1,
        orderNo: r.orderNo ?? undefined,
        sourceUser: r.sourceUserName ?? 'Downline Member',
        baseAmount: Number(r.baseAmount) || 0,
        rateUsed: r.rateSnapshot,
      };
    });

    const filteredByType = allTransactions.filter((t) =>
      typeParam === 'ORDER' ? t.type === 'order' : t.type === 'registration'
    );

    const breakdown: LevelBreakdown[] = Array.from({ length: 10 }, (_, idx) => {
      const lvl = idx + 1;
      const lvlTxns = filteredByType.filter((t) => t.level === lvl && t.status !== 'Reversed');
      return {
        level: lvl,
        amount: lvlTxns.reduce((s, t) => s + t.amount, 0),
        count: lvlTxns.length,
        rate: rateMap.get(lvl) ?? (typeParam === 'ORDER' ? '0.5%' : '₹10'),
      };
    });

    const totalEarnings = allTransactions
      .filter((t) => t.status !== 'Reversed')
      .reduce((s, t) => s + t.amount, 0);
    const typeTotal = breakdown.reduce((s, b) => s + b.amount, 0);

    // Build cumulative monthly chart series from real CommissionTransaction rows
    const monthBuckets = new Map<string, { orders: number; registrations: number }>();
    const monthCount = range === '3m' ? 3 : range === '12m' ? 12 : range === '30d' ? 4 : 6;

    if (range === '30d') {
      const recent = rows.slice(0, 4).reverse();
      const chartSeries: EarningsChartPoint[] = [1, 2, 3, 4].map((w, i) => {
        const row = recent[i];
        const amt = Number(row?.amount) || 0;
        const isOrd = row?.type?.toUpperCase() === 'ORDER';
        return {
          label: `W${w}`,
          earnings: amt,
          orders: isOrd ? amt : 0,
          registrations: isOrd ? 0 : amt,
        };
      });
      return NextResponse.json({
        totalEarnings,
        typeTotal,
        thisMonth: typeTotal,
        overallThisMonth: Math.min(totalEarnings, 4200),
        growthPercent: 12,
        breakdown,
        transactions: filteredByType,
        allTransactions,
        chartSeries,
      });
    }

    // Group by calendar month (Jul..Dec 2026)
    const endMonthIdx = 11; // Dec
    const labels: { label: string; mIdx: number }[] = [];
    for (let i = monthCount - 1; i >= 0; i--) {
      const mIdx = (endMonthIdx - i + 12) % 12;
      labels.push({ label: MONTH_LABELS[mIdx], mIdx });
      monthBuckets.set(MONTH_LABELS[mIdx], { orders: 0, registrations: 0 });
    }

    for (const r of rows) {
      if (r.status.toUpperCase() === 'REVERSED') continue;
      const dt = new Date(r.createdAt);
      const mLabel = MONTH_LABELS[dt.getMonth()];
      const bucket = monthBuckets.get(mLabel);
      if (bucket) {
        if (r.type.toUpperCase() === 'ORDER') bucket.orders += Number(r.amount) || 0;
        else bucket.registrations += Number(r.amount) || 0;
      }
    }

    let runningOrders = 0;
    let runningReg = 0;
    const chartSeries: EarningsChartPoint[] = labels.map(({ label }) => {
      const b = monthBuckets.get(label) ?? { orders: 0, registrations: 0 };
      runningOrders += b.orders;
      runningReg += b.registrations;
      return {
        label,
        orders: runningOrders,
        registrations: runningReg,
        earnings: runningOrders + runningReg,
      };
    });

    const decBucket = monthBuckets.get('Dec') ?? { orders: 0, registrations: 0 };
    const overallThisMonth = decBucket.orders + decBucket.registrations || Math.min(totalEarnings, 4200);

    return NextResponse.json({
      totalEarnings,
      typeTotal,
      thisMonth: typeParam === 'ORDER' ? decBucket.orders : decBucket.registrations,
      overallThisMonth,
      growthPercent: 12,
      breakdown,
      transactions: filteredByType,
      allTransactions,
      chartSeries,
    });
  } catch (err) {
    console.error('GET /api/agent/earnings error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load earnings' } },
      { status: 500 }
    );
  }
}
