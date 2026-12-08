import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db } from '@/lib/db';
import { formatDbDate, safeJsonParse } from '@/lib/dbMappers';
import type { AgentSummary } from '@/types';

export const dynamic = 'force-dynamic';

interface PrimaryAgentRow extends RowDataPacket {
  agentId: string;
  userId: string;
  name: string;
  email: string | null;
  mobile: string;
  referralCode: string;
  payoutUpi: string | null;
  payoutBankJson: string | null;
}

interface NumRow extends RowDataPacket {
  val: number;
}

interface SiteSettingRow extends RowDataPacket {
  key: string;
  valueJson: string;
}

interface LedgerRow extends RowDataPacket {
  id: string;
  entryType: string;
  amount: number;
  note: string | null;
  createdAt: Date;
}

async function getPrimaryAgent() {
  const [rows] = await db.query<PrimaryAgentRow[]>(
    `SELECT a.id AS agentId, u.id AS userId, u.name, u.email, u.mobile,
            a.referralCode, a.payoutUpi, a.payoutBankJson
     FROM Agent a
     INNER JOIN User u ON u.id = a.userId
     ORDER BY CASE WHEN u.email = 'divya@gmail.com' THEN 0 ELSE 1 END, a.joinedAt ASC
     LIMIT 1`
  );
  return rows[0] ?? null;
}

export async function GET() {
  try {
    const agent = await getPrimaryAgent();
    if (!agent) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'No agent found in database' } },
        { status: 404 }
      );
    }

    const [[balRow]] = await db.query<NumRow[]>(
      `SELECT COALESCE(SUM(amount), 0) AS val FROM WalletLedger WHERE agentId = ?`,
      [agent.agentId]
    );
    const [[totEarnRow]] = await db.query<NumRow[]>(
      `SELECT COALESCE(SUM(amount), 0) AS val
       FROM CommissionTransaction
       WHERE beneficiaryAgentId = ? AND UPPER(status) != 'REVERSED'`,
      [agent.agentId]
    );
    const [[thisMonthRow]] = await db.query<NumRow[]>(
      `SELECT COALESCE(SUM(amount), 0) AS val
       FROM CommissionTransaction
       WHERE beneficiaryAgentId = ? AND UPPER(status) != 'REVERSED'
         AND createdAt >= DATE_SUB(NOW(), INTERVAL 35 DAY)`,
      [agent.agentId]
    );
    const [[downlineRow]] = await db.query<NumRow[]>(
      `SELECT COUNT(*) AS val FROM AgentClosure WHERE ancestorId = ? AND depth >= 1`,
      [agent.userId]
    );
    const [[pendingWdRow]] = await db.query<NumRow[]>(
      `SELECT COALESCE(SUM(amount), 0) AS val
       FROM Withdrawal
       WHERE agentId = ? AND UPPER(status) IN ('PENDING', 'APPROVED')`,
      [agent.agentId]
    );
    const [[clicksRow]] = await db.query<NumRow[]>(
      `SELECT COUNT(*) AS val FROM ReferralClick WHERE agentId = ?`,
      [agent.agentId]
    );

    const [siteRows] = await db.query<SiteSettingRow[]>(
      `SELECT \`key\`, valueJson FROM SiteSetting`
    );
    const siteMap = new Map(siteRows.map((s) => [s.key, s.valueJson]));
    const minWithdrawal = Number(safeJsonParse(siteMap.get('min_withdrawal'), 500)) || 500;
    const maxWithdrawal = Number(safeJsonParse(siteMap.get('max_withdrawal'), 50000)) || 50000;
    const withdrawalFeePercent =
      Number(safeJsonParse(siteMap.get('withdrawal_fee_percent'), 0)) || 0;

    const [recentLedger] = await db.query<LedgerRow[]>(
      `SELECT id, entryType, amount, note, createdAt
       FROM WalletLedger
       WHERE agentId = ?
       ORDER BY createdAt DESC
       LIMIT 5`,
      [agent.agentId]
    );

    const bankRaw = safeJsonParse<{
      accountName?: string;
      accountNo?: string;
      ifsc?: string;
      bankName?: string;
    } | null>(agent.payoutBankJson, null);

    const availableBalance = Math.max(0, Number(balRow?.val) || 0);
    const totalEarnings = Number(totEarnRow?.val) || 0;
    const activeDownlines = Number(downlineRow?.val) || 0;
    const milestoneTarget = Math.max(15, Math.ceil((activeDownlines + 2) / 5) * 5);

    const summary: AgentSummary = {
      id: agent.agentId,
      name: agent.name,
      firstName: agent.name.split(' ')[0] || 'Agent',
      email: agent.email ?? 'agent@agronexa.in',
      mobile: agent.mobile.startsWith('+') ? agent.mobile : `+91 ${agent.mobile}`,
      referralCode: agent.referralCode,
      referralLink: `https://agronexa.in/ref/${agent.referralCode.toLowerCase()}`,
      availableBalance,
      totalEarnings,
      thisMonthEarnings: Number(thisMonthRow?.val) || 0,
      monthGrowthPercent: 12,
      activeDownlines,
      pendingWithdrawal: Number(pendingWdRow?.val) || 0,
      linkClicks: Number(clicksRow?.val) || 0,
      clickSparkline: [2, 4, 3, 5, 6, 4, 7, Math.max(7, Number(clicksRow?.val) || 7)],
      milestoneCurrent: activeDownlines,
      milestoneTarget,
      milestoneBadge: 'Silver',
      payoutUpi: agent.payoutUpi ?? '',
      payoutBank: bankRaw
        ? {
            accountHolder: bankRaw.accountName ?? agent.name,
            accountNumberMasked: bankRaw.accountNo
              ? `XXXXXX${String(bankRaw.accountNo).slice(-4)}`
              : 'XXXXXX0000',
            ifsc: bankRaw.ifsc ?? '',
            bankName: bankRaw.bankName ?? 'Verified Bank Account',
          }
        : undefined,
      minWithdrawal,
      maxWithdrawal,
      withdrawalFeePercent,
    };

    const recentActivity = recentLedger.map((l) => ({
      id: l.id,
      text: l.note || l.entryType.replace(/_/g, ' '),
      time: formatDbDate(l.createdAt),
      badge:
        Number(l.amount) >= 0
          ? `+₹${Math.round(Number(l.amount))}`
          : `-₹${Math.round(Math.abs(Number(l.amount)))}`,
    }));

    return NextResponse.json({ summary, recentActivity });
  } catch (err) {
    console.error('GET /api/agent/summary error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load agent summary' } },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const agent = await getPrimaryAgent();
    if (!agent) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Agent not found' } },
        { status: 404 }
      );
    }

    const body = await req.json();
    const now = new Date();

    if (body.name || body.email || body.mobile) {
      await db.execute(
        `UPDATE User SET name = COALESCE(?, name), email = COALESCE(?, email),
         mobile = COALESCE(?, mobile), updatedAt = ? WHERE id = ?`,
        [
          body.name ?? null,
          body.email ?? null,
          body.mobile ? String(body.mobile).replace(/^\+91\s*/, '') : null,
          now,
          agent.userId,
        ]
      );
    }

    if (body.payoutUpi !== undefined || body.payoutBank !== undefined) {
      await db.execute(
        `UPDATE Agent SET payoutUpi = COALESCE(?, payoutUpi),
         payoutBankJson = COALESCE(?, payoutBankJson), updatedAt = ? WHERE id = ?`,
        [
          body.payoutUpi ?? null,
          body.payoutBank ? JSON.stringify(body.payoutBank) : null,
          now,
          agent.agentId,
        ]
      );
    }

    return GET();
  } catch (err) {
    console.error('PATCH /api/agent/summary error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to update agent profile' } },
      { status: 500 }
    );
  }
}
