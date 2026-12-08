import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db, generateId } from '@/lib/db';
import { formatDbDate, mapWithdrawalStatus, safeJsonParse } from '@/lib/dbMappers';
import type { WithdrawalStatus } from '@/types';

export const dynamic = 'force-dynamic';

interface WdRow extends RowDataPacket {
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

interface SiteSettingRow extends RowDataPacket {
  key: string;
  valueJson: string;
}

interface NumRow extends RowDataPacket {
  val: number;
}

interface ActorRow extends RowDataPacket {
  id: string;
}

export async function GET() {
  try {
    const [rows] = await db.query<WdRow[]>(
      `SELECT w.id, w.agentId, u.name AS agentName, a.referralCode AS agentCode,
              w.amount, w.fee, w.netAmount, w.method, w.status,
              w.payoutSnapshotJson, w.txnReference, w.remarks,
              w.requestedAt, w.processedAt
       FROM Withdrawal w
       INNER JOIN Agent a ON a.id = w.agentId
       INNER JOIN User u ON u.id = a.userId
       ORDER BY w.requestedAt DESC`
    );

    const [sites] = await db.query<SiteSettingRow[]>(
      `SELECT \`key\`, valueJson FROM SiteSetting`
    );
    const siteMap = new Map(sites.map((s) => [s.key, s.valueJson]));

    return NextResponse.json({
      withdrawals: rows.map((w) => {
        const snap = safeJsonParse<{ upi?: string; web3Wallet?: string }>(
          w.payoutSnapshotJson,
          {}
        );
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
          payoutMethod:
            w.method?.toUpperCase() === 'WEB3' && snap.web3Wallet
              ? `Web3: ${snap.web3Wallet.slice(0, 10)}...`
              : snap.upi
              ? `UPI: ${snap.upi}`
              : w.method,
          txnReference: w.txnReference ?? undefined,
          remarks: w.remarks ?? undefined,
          processedAt: w.processedAt ? formatDbDate(w.processedAt) : undefined,
        };
      }),
      limits: {
        min: Number(safeJsonParse(siteMap.get('min_withdrawal'), 500)) || 500,
        max: Number(safeJsonParse(siteMap.get('max_withdrawal'), 50000)) || 50000,
        feePercent: Number(safeJsonParse(siteMap.get('withdrawal_fee_percent'), 0)) || 0,
      },
    });
  } catch (err) {
    console.error('GET /api/admin/withdrawals error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load withdrawals' } },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const conn = await db.getConnection();
  try {
    const body = await req.json();
    const now = new Date();

    // Case 1: Update withdrawal limits in SiteSetting
    if (body.limits) {
      const { min, max, feePercent } = body.limits;
      await conn.execute(
        `UPDATE SiteSetting SET valueJson = ?, updatedAt = ? WHERE \`key\` = 'min_withdrawal'`,
        [JSON.stringify(Number(min)), now]
      );
      await conn.execute(
        `UPDATE SiteSetting SET valueJson = ?, updatedAt = ? WHERE \`key\` = 'max_withdrawal'`,
        [JSON.stringify(Number(max)), now]
      );
      await conn.execute(
        `UPDATE SiteSetting SET valueJson = ?, updatedAt = ? WHERE \`key\` = 'withdrawal_fee_percent'`,
        [JSON.stringify(Number(feePercent)), now]
      );
      return NextResponse.json(body.limits);
    }

    // Case 2: Process individual withdrawal request
    const { id, status, txnReference, remarks } = body as {
      id: string;
      status: WithdrawalStatus;
      txnReference?: string;
      remarks?: string;
    };

    await conn.beginTransaction();

    const [existingRows] = await conn.query<WdRow[]>(
      `SELECT w.*, u.name AS agentName, a.referralCode AS agentCode
       FROM Withdrawal w
       INNER JOIN Agent a ON a.id = w.agentId
       INNER JOIN User u ON u.id = a.userId
       WHERE w.id = ? LIMIT 1`,
      [id]
    );
    const existing = existingRows[0];
    if (!existing) {
      await conn.rollback();
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Withdrawal not found' } },
        { status: 404 }
      );
    }

    const [actors] = await conn.query<ActorRow[]>(
      `SELECT id FROM User WHERE UPPER(role) IN ('SUPER_ADMIN', 'ADMIN') LIMIT 1`
    );
    const adminId = actors[0]?.id ?? null;
    const dbStatus = status.toUpperCase();

    await conn.execute(
      `UPDATE Withdrawal
       SET status = ?, txnReference = COALESCE(?, txnReference),
           remarks = COALESCE(?, remarks), adminId = ?, processedAt = ?
       WHERE id = ?`,
      [dbStatus, txnReference ?? null, remarks ?? null, adminId, now, id]
    );

    // If rejecting an active pending/approved request, release locked funds back to WalletLedger (WD-04)
    if (
      dbStatus === 'REJECTED' &&
      existing.status.toUpperCase() !== 'REJECTED' &&
      existing.status.toUpperCase() !== 'PAID'
    ) {
      const [[balRow]] = await conn.query<NumRow[]>(
        `SELECT COALESCE(SUM(amount), 0) AS val FROM WalletLedger WHERE agentId = ?`,
        [existing.agentId]
      );
      const nextBal = (Number(balRow?.val) || 0) + Number(existing.amount);
      await conn.execute(
        `INSERT INTO WalletLedger
          (id, agentId, entryType, amount, balanceAfter, refType, refId, note, createdAt)
         VALUES (?, ?, 'WITHDRAWAL_RELEASE', ?, ?, 'WITHDRAWAL', ?, ?, ?)`,
        [
          generateId('wlg'),
          existing.agentId,
          Number(existing.amount),
          nextBal,
          existing.id,
          `Withdrawal rejected refund: ${remarks ?? ''}`,
          now,
        ]
      );
    }

    if (adminId) {
      await conn.execute(
        `INSERT INTO AuditLog (id, actorId, action, entityType, entityId, beforeJson, afterJson, createdAt)
         VALUES (?, ?, ?, 'Withdrawal', ?, ?, ?, ?)`,
        [
          generateId('aud'),
          adminId,
          `WITHDRAWAL_${dbStatus}`,
          existing.id,
          JSON.stringify({ status: existing.status }),
          JSON.stringify({ status: dbStatus, txnReference: txnReference ?? '' }),
          now,
        ]
      );
    }

    await conn.commit();

    const snap = safeJsonParse<{ upi?: string }>(existing.payoutSnapshotJson, {});
    return NextResponse.json({
      id: existing.id,
      agentId: existing.agentId,
      agentName: existing.agentName,
      agentCode: existing.agentCode,
      date: formatDbDate(existing.requestedAt),
      amount: Number(existing.amount),
      fee: Number(existing.fee),
      netAmount: Number(existing.netAmount),
      status,
      payoutMethod: snap.upi ? `UPI: ${snap.upi}` : existing.method,
      txnReference: txnReference ?? existing.txnReference ?? undefined,
      remarks: remarks ?? existing.remarks ?? undefined,
      processedAt: formatDbDate(now),
    });
  } catch (err) {
    await conn.rollback();
    console.error('PATCH /api/admin/withdrawals error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to process withdrawal' } },
      { status: 500 }
    );
  } finally {
    conn.release();
  }
}
