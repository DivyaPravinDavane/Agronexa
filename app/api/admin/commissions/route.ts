import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db, generateId } from '@/lib/db';
import { formatDbDateTime, mapOrderStatus, safeJsonParse } from '@/lib/dbMappers';
import type { CommissionSettings } from '@/types';

export const dynamic = 'force-dynamic';

interface CommSettingRow extends RowDataPacket {
  id: string;
  type: string;
  level: number;
  enabled: number;
  valueType: string;
  value: number;
  version: number;
  updatedAt: Date;
}

interface SiteSettingRow extends RowDataPacket {
  key: string;
  valueJson: string;
}

interface ActorRow extends RowDataPacket {
  id: string;
}

export async function GET() {
  try {
    const [rows] = await db.query<CommSettingRow[]>(
      `SELECT id, type, level, enabled, valueType, value, version, updatedAt
       FROM CommissionSetting
       ORDER BY type ASC, level ASC`
    );
    const [sites] = await db.query<SiteSettingRow[]>(
      `SELECT \`key\`, valueJson FROM SiteSetting`
    );
    const siteMap = new Map(sites.map((s) => [s.key, s.valueJson]));

    const orderRules = rows
      .filter((r) => r.type.toUpperCase() === 'ORDER')
      .map((r) => ({
        level: Number(r.level),
        enabled: Boolean(r.enabled),
        valueType: r.valueType.toUpperCase() === 'FIXED' ? ('fixed' as const) : ('percent' as const),
        value: Number(r.value) || 0,
      }));

    const registrationRules = rows
      .filter((r) => r.type.toUpperCase() === 'REGISTRATION')
      .map((r) => ({
        level: Number(r.level),
        enabled: Boolean(r.enabled),
        valueType: r.valueType.toUpperCase() === 'PERCENT' ? ('percent' as const) : ('fixed' as const),
        value: Number(r.value) || 0,
      }));

    const triggerRaw = safeJsonParse<string[]>(siteMap.get('trigger_statuses'), ['DELIVERED']);
    const holdPeriodDays = Number(safeJsonParse(siteMap.get('hold_days'), 0)) || 0;
    const rateCeilingPercent = Number(safeJsonParse(siteMap.get('rate_ceiling_percent'), 15)) || 15;
    const regTrigger = safeJsonParse<string>(siteMap.get('registration_trigger'), 'ON_SIGNUP');

    const version = rows.reduce((max, r) => Math.max(max, Number(r.version) || 1), 1);
    const latestUpdate = rows[0]?.updatedAt ? formatDbDateTime(rows[0].updatedAt) : '—';

    const settings: CommissionSettings = {
      orderRules,
      registrationRules,
      triggerStatuses: triggerRaw.map((s) => mapOrderStatus(s)),
      holdPeriodDays,
      commissionableBasis: 'subtotal_excl_all',
      registrationAfterFirstOrder: regTrigger === 'AFTER_FIRST_ORDER',
      rateCeilingPercent,
      skipSuspendedAgents: 'skip',
      version,
      updatedAt: latestUpdate,
    };

    return NextResponse.json(settings);
  } catch (err) {
    console.error('GET /api/admin/commissions error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load commission settings' } },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const conn = await db.getConnection();
  try {
    const body = (await req.json()) as CommissionSettings;
    const now = new Date();
    const nextVersion = (body.version || 1) + 1;

    await conn.beginTransaction();

    for (const r of body.orderRules) {
      await conn.execute(
        `UPDATE CommissionSetting
         SET enabled = ?, valueType = ?, value = ?, version = ?, updatedAt = ?
         WHERE UPPER(type) = 'ORDER' AND level = ?`,
        [r.enabled ? 1 : 0, r.valueType.toUpperCase(), Number(r.value), nextVersion, now, r.level]
      );
    }

    for (const r of body.registrationRules) {
      await conn.execute(
        `UPDATE CommissionSetting
         SET enabled = ?, valueType = ?, value = ?, version = ?, updatedAt = ?
         WHERE UPPER(type) = 'REGISTRATION' AND level = ?`,
        [r.enabled ? 1 : 0, r.valueType.toUpperCase(), Number(r.value), nextVersion, now, r.level]
      );
    }

    const siteUpdates: [string, string][] = [
      ['trigger_statuses', JSON.stringify(body.triggerStatuses.map((s) => s.toUpperCase()))],
      ['hold_days', JSON.stringify(Number(body.holdPeriodDays) || 0)],
      ['rate_ceiling_percent', JSON.stringify(Number(body.rateCeilingPercent) || 15)],
      ['registration_trigger', JSON.stringify(body.registrationAfterFirstOrder ? 'AFTER_FIRST_ORDER' : 'ON_SIGNUP')],
    ];

    for (const [k, valJson] of siteUpdates) {
      await conn.execute(
        `UPDATE SiteSetting SET valueJson = ?, updatedAt = ? WHERE \`key\` = ?`,
        [valJson, now, k]
      );
    }

    const [actors] = await conn.query<ActorRow[]>(
      `SELECT id FROM User WHERE UPPER(role) IN ('SUPER_ADMIN', 'ADMIN') LIMIT 1`
    );
    if (actors[0]?.id) {
      await conn.execute(
        `INSERT INTO AuditLog (id, actorId, action, entityType, entityId, beforeJson, afterJson, createdAt)
         VALUES (?, ?, 'COMMISSION_SETTINGS_UPDATED', 'CommissionSetting', ?, ?, ?, ?)`,
        [
          generateId('aud'),
          actors[0].id,
          `v${nextVersion}`,
          JSON.stringify({ version: body.version }),
          JSON.stringify({
            version: nextVersion,
            holdDays: body.holdPeriodDays,
            orderL1: body.orderRules[0]?.value,
          }),
          now,
        ]
      );
    }

    await conn.commit();
    return GET();
  } catch (err) {
    await conn.rollback();
    console.error('PUT /api/admin/commissions error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to save commission settings' } },
      { status: 500 }
    );
  } finally {
    conn.release();
  }
}
