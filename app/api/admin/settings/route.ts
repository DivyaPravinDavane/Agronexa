import { NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db } from '@/lib/db';
import { formatDbDateTime, safeJsonParse } from '@/lib/dbMappers';

export const dynamic = 'force-dynamic';

interface AdminUserRow extends RowDataPacket {
  id: string;
  name: string;
  email: string | null;
  role: string;
  status: string;
  updatedAt: Date;
}

interface AuditLogRow extends RowDataPacket {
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

export async function GET() {
  try {
    const [admins] = await db.query<AdminUserRow[]>(
      `SELECT id, name, email, role, status, updatedAt
       FROM User
       WHERE UPPER(role) IN ('SUPER_ADMIN', 'ADMIN', 'FINANCE', 'SUPPORT')
       ORDER BY createdAt ASC`
    );

    const [logs] = await db.query<AuditLogRow[]>(
      `SELECT al.id, al.action, al.entityType, al.entityId, al.beforeJson, al.afterJson,
              al.createdAt, u.name AS actorName, u.role AS actorRole
       FROM AuditLog al
       LEFT JOIN User u ON u.id = al.actorId
       ORDER BY al.createdAt DESC
       LIMIT 50`
    );

    return NextResponse.json({
      adminUsers: admins.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email ?? 'admin@agronexa.in',
        role:
          u.role.toUpperCase() === 'SUPER_ADMIN'
            ? 'Super Admin'
            : u.role.toUpperCase() === 'FINANCE'
            ? 'Finance'
            : u.role.toUpperCase() === 'SUPPORT'
            ? 'Support'
            : 'Admin',
        status: u.status.toUpperCase() === 'ACTIVE' ? 'Active' : 'Inactive',
        lastActive: formatDbDateTime(u.updatedAt),
      })),
      auditLogs: logs.map((l) => ({
        id: l.id,
        timestamp: formatDbDateTime(l.createdAt),
        actor: l.actorName ?? 'Admin',
        actorRole: l.actorRole ?? 'SUPER_ADMIN',
        action: l.action,
        entityType: l.entityType,
        entityId: l.entityId,
        before: safeJsonParse(l.beforeJson, {}),
        after: safeJsonParse(l.afterJson, {}),
      })),
    });
  } catch (err) {
    console.error('GET /api/admin/settings error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load admin settings' } },
      { status: 500 }
    );
  }
}
