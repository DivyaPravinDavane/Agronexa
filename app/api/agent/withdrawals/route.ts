import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db, generateId } from '@/lib/db';
import { formatDbDate, mapWithdrawalStatus, safeJsonParse } from '@/lib/dbMappers';
import type { Withdrawal } from '@/types';

export const dynamic = 'force-dynamic';

interface PrimaryAgentRow extends RowDataPacket {
  agentId: string;
  name: string;
  referralCode: string;
  payoutUpi: string | null;
  payoutBankJson: string | null;
}

interface WithdrawalRow extends RowDataPacket {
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
  processedAt: Date | null;
}

interface NumRow extends RowDataPacket {
  val: number;
}

interface SiteSettingRow extends RowDataPacket {
  key: string;
  valueJson: string;
}

function mapWithdrawalRow(w: WithdrawalRow): Withdrawal {
  const snap = safeJsonParse<{ upi?: string; bank?: string; web3Wallet?: string }>(
    w.payoutSnapshotJson,
    {}
  );
  const payoutMethod =
    w.method?.toUpperCase() === 'WEB3' && snap.web3Wallet
      ? `Web3: ${snap.web3Wallet.slice(0, 10)}...`
      : snap.upi
      ? `UPI: ${snap.upi}`
      : w.method || 'UPI';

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
    payoutMethod,
    txnReference: w.txnReference ?? undefined,
    remarks: w.remarks ?? undefined,
    processedAt: w.processedAt ? formatDbDate(w.processedAt) : undefined,
  };
}

export async function GET() {
  try {
    const [agentRows] = await db.query<PrimaryAgentRow[]>(
      `SELECT a.id AS agentId, u.name, a.referralCode, a.payoutUpi, a.payoutBankJson
       FROM Agent a INNER JOIN User u ON u.id = a.userId
       ORDER BY CASE WHEN u.email = 'divya@gmail.com' THEN 0 ELSE 1 END, a.joinedAt ASC
       LIMIT 1`
    );
    const agent = agentRows[0];
    if (!agent) {
      return NextResponse.json({ withdrawals: [] });
    }

    const [rows] = await db.query<WithdrawalRow[]>(
      `SELECT w.id, w.agentId, u.name AS agentName, a.referralCode AS agentCode,
              w.amount, w.fee, w.netAmount, w.method, w.status,
              w.payoutSnapshotJson, w.txnReference, w.remarks,
              w.requestedAt, w.processedAt
       FROM Withdrawal w
       INNER JOIN Agent a ON a.id = w.agentId
       INNER JOIN User u ON u.id = a.userId
       WHERE w.agentId = ?
       ORDER BY w.requestedAt DESC`,
      [agent.agentId]
    );

    return NextResponse.json({
      withdrawals: rows.map(mapWithdrawalRow),
    });
  } catch (err) {
    console.error('GET /api/agent/withdrawals error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load withdrawals' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const conn = await db.getConnection();
  try {
    const { amount } = (await req.json()) as { amount: number };
    const reqAmount = Number(amount) || 0;

    await conn.beginTransaction();

    const [agentRows] = await conn.query<PrimaryAgentRow[]>(
      `SELECT a.id AS agentId, u.name, a.referralCode, a.payoutUpi, a.payoutBankJson
       FROM Agent a INNER JOIN User u ON u.id = a.userId
       ORDER BY CASE WHEN u.email = 'divya@gmail.com' THEN 0 ELSE 1 END, a.joinedAt ASC
       LIMIT 1`
    );
    const agent = agentRows[0];
    if (!agent) throw new Error('Agent not found');

    const [siteRows] = await conn.query<SiteSettingRow[]>(
      `SELECT \`key\`, valueJson FROM SiteSetting`
    );
    const siteMap = new Map(siteRows.map((s) => [s.key, s.valueJson]));
    const minW = Number(safeJsonParse(siteMap.get('min_withdrawal'), 500)) || 500;
    const feePct = Number(safeJsonParse(siteMap.get('withdrawal_fee_percent'), 0)) || 0;

    const [[balRow]] = await conn.query<NumRow[]>(
      `SELECT COALESCE(SUM(amount), 0) AS val FROM WalletLedger WHERE agentId = ?`,
      [agent.agentId]
    );
    const available = Number(balRow?.val) || 0;

    if (reqAmount < minW) {
      await conn.rollback();
      return NextResponse.json(
        { error: { code: 'VALIDATION', message: `Minimum withdrawal is ₹${minW}` } },
        { status: 400 }
      );
    }
    if (reqAmount > available) {
      await conn.rollback();
      return NextResponse.json(
        { error: { code: 'INSUFFICIENT_BALANCE', message: 'Amount exceeds available wallet balance' } },
        { status: 400 }
      );
    }

    const fee = Math.round((reqAmount * feePct) / 100);
    const netAmount = reqAmount - fee;
    const wdId = generateId('wd');
    const now = new Date();
    const snapshot = JSON.stringify({
      upi: agent.payoutUpi ?? '',
      bank: agent.payoutBankJson ? safeJsonParse(agent.payoutBankJson, null) : null,
    });

    await conn.execute(
      `INSERT INTO Withdrawal
        (id, agentId, amount, fee, netAmount, method, status, payoutSnapshotJson, remarks, requestedAt)
       VALUES (?, ?, ?, ?, ?, 'UPI', 'PENDING', ?, 'Requested by agent', ?)`,
      [wdId, agent.agentId, reqAmount, fee, netAmount, snapshot, now]
    );

    const nextBal = available - reqAmount;
    await conn.execute(
      `INSERT INTO WalletLedger
        (id, agentId, entryType, amount, balanceAfter, refType, refId, note, createdAt)
       VALUES (?, ?, 'WITHDRAWAL_LOCK', ?, ?, 'WITHDRAWAL', ?, 'Withdrawal request locked', ?)`,
      [generateId('wlg'), agent.agentId, -reqAmount, nextBal, wdId, now]
    );

    await conn.commit();

    return NextResponse.json(
      {
        id: wdId,
        agentId: agent.agentId,
        agentName: agent.name,
        agentCode: agent.referralCode,
        date: formatDbDate(now),
        amount: reqAmount,
        fee,
        netAmount,
        status: 'Pending',
        payoutMethod: `UPI: ${agent.payoutUpi ?? 'Saved UPI'}`,
        remarks: 'Requested by agent',
      },
      { status: 201 }
    );
  } catch (err) {
    await conn.rollback();
    console.error('POST /api/agent/withdrawals error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to request withdrawal' } },
      { status: 500 }
    );
  } finally {
    conn.release();
  }
}
