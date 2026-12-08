import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db } from '@/lib/db';
import { mapProductRow, type DbProductRow } from '@/lib/dbMappers';

export const dynamic = 'force-dynamic';

interface ProductQueryRow extends RowDataPacket, DbProductRow {}

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const slug = decodeURIComponent(params.slug);
    const [rows] = await db.query<ProductQueryRow[]>(
      `SELECT p.id, p.name, p.slug, p.categoryId, p.price, p.mrp, p.stock,
              p.rating, p.reviewCount, p.description, p.highlightsJson,
              p.imagesJson, p.commissionOverrideJson, p.status, p.featured,
              c.name AS categoryName, c.slug AS categorySlug
       FROM Product p
       LEFT JOIN Category c ON c.id = p.categoryId
       WHERE p.slug = ? OR p.id = ?
       LIMIT 1`,
      [slug, slug]
    );

    if (!rows.length) {
      return NextResponse.json(null, { status: 404 });
    }
    return NextResponse.json(mapProductRow(rows[0]));
  } catch (err) {
    console.error('GET /api/products/[slug] error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load product' } },
      { status: 500 }
    );
  }
}
