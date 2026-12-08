import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db } from '@/lib/db';
import { formatDbDate, mapAgentStatus } from '@/lib/dbMappers';
import { maskMobile } from '@/lib/format';
import type { NetworkNode } from '@/types';

export const dynamic = 'force-dynamic';

interface RootRow extends RowDataPacket {
  agentId: string;
  userId: string;
  name: string;
  mobile: string;
  referralCode: string;
  status: string;
  city: string | null;
  state: string | null;
  joinedAt: Date;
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
  childCount: number;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const parentId = searchParams.get('parentId');

    const [rootRows] = await db.query<RootRow[]>(
      `SELECT a.id AS agentId, u.id AS userId, u.name, u.mobile,
              a.referralCode, a.status, u.city, u.state, a.joinedAt
       FROM Agent a
       INNER JOIN User u ON u.id = a.userId
       ORDER BY CASE WHEN u.email = 'divya@gmail.com' THEN 0 ELSE 1 END, a.joinedAt ASC
       LIMIT 1`
    );
    const rootRow = rootRows[0];
    if (!rootRow) {
      return NextResponse.json({ root: null, nodes: [], levelCounts: {}, stats: { totalDownlines: 0, level1Count: 0, activeThisMonth: 0, topLevel: 0 } });
    }

    const [downlines] = await db.query<DownlineRow[]>(
      `SELECT u.id AS userId, u.name, u.mobile, u.referrerId, u.city, u.state,
              ac.depth, a.referralCode, COALESCE(a.status, u.status) AS agentStatus,
              COALESCE(a.joinedAt, u.createdAt) AS joinedAt,
              (SELECT COUNT(*) FROM \`Order\` o WHERE o.userId = u.id) AS personalOrders,
              (SELECT COALESCE(SUM(ct.amount), 0)
               FROM CommissionTransaction ct
               WHERE ct.beneficiaryAgentId = ? AND ct.sourceUserId = u.id) AS earningsForYou,
              (SELECT COUNT(*) FROM User cu WHERE cu.referrerId = u.id) AS childCount
       FROM AgentClosure ac
       INNER JOIN User u ON u.id = ac.descendantId
       LEFT JOIN Agent a ON a.userId = u.id
       WHERE ac.ancestorId = ? AND ac.depth BETWEEN 1 AND 10
       ORDER BY ac.depth ASC, u.createdAt ASC`,
      [rootRow.agentId, rootRow.userId]
    );

    const nodes: NetworkNode[] = downlines.map((d) => ({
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
      totalDownlines: Number(d.childCount) || 0,
      city: [d.city, d.state].filter(Boolean).join(', ') || 'Maharashtra',
      hasChildren: Number(d.childCount) > 0,
    }));

    // If caller asks for lazy children of a specific parentId
    if (parentId) {
      const targetParent = parentId === 'node-you' ? rootRow.userId : parentId;
      return NextResponse.json(nodes.filter((n) => n.parentId === targetParent));
    }

    const levelCounts: Record<number, number> = {};
    let maxLvl = 0;
    for (let l = 1; l <= 10; l++) {
      const cnt = nodes.filter((n) => n.level === l).length;
      levelCounts[l] = cnt;
      if (cnt > 0) maxLvl = l;
    }

    const root: NetworkNode = {
      id: rootRow.userId,
      name: `${rootRow.name} (You)`,
      code: rootRow.referralCode,
      maskedMobile: maskMobile(rootRow.mobile),
      level: 0,
      parentId: null,
      joinedDate: formatDbDate(rootRow.joinedAt),
      status: mapAgentStatus(rootRow.status),
      personalOrders: 0,
      earningsForYou: nodes.reduce((s, n) => s + n.earningsForYou, 0),
      totalDownlines: nodes.length,
      city: [rootRow.city, rootRow.state].filter(Boolean).join(', ') || 'Pune, MH',
      hasChildren: nodes.some((n) => n.level === 1),
    };

    return NextResponse.json({
      root,
      nodes,
      levelCounts,
      stats: {
        totalDownlines: nodes.length,
        level1Count: levelCounts[1] ?? 0,
        activeThisMonth: nodes.filter((n) => n.status === 'Active').length,
        topLevel: maxLvl,
      },
    });
  } catch (err) {
    console.error('GET /api/agent/network error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load referral network' } },
      { status: 500 }
    );
  }
}
