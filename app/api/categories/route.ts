import { NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

interface CategoryRow extends RowDataPacket {
  id: string;
  name: string;
  slug: string;
  icon: string;
  productCount: number;
}

export async function GET() {
  try {
    const [rows] = await db.query<CategoryRow[]>(
      `SELECT c.id, c.name, c.slug, c.icon,
              COUNT(CASE WHEN p.status = 'ACTIVE' THEN 1 END) AS productCount
       FROM Category c
       LEFT JOIN Product p ON p.categoryId = c.id
       GROUP BY c.id, c.name, c.slug, c.icon
       ORDER BY productCount DESC, c.name ASC`
    );

    const categories = rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      description: `${r.name} agricultural inputs`,
      productCount: Number(r.productCount) || 0,
    }));

    return NextResponse.json(categories);
  } catch (err) {
    console.error('GET /api/categories error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load categories' } },
      { status: 500 }
    );
  }
}
