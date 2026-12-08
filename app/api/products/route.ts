import { NextRequest, NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { db, generateId } from '@/lib/db';
import { mapProductRow, type DbProductRow } from '@/lib/dbMappers';

export const dynamic = 'force-dynamic';

interface ProductQueryRow extends RowDataPacket, DbProductRow {}
interface CategoryLookupRow extends RowDataPacket {
  id: string;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.trim() ?? '';
    const category = searchParams.get('category')?.trim() ?? '';
    const sort = searchParams.get('sort') ?? 'popular';
    const includeArchived = searchParams.get('includeArchived') === 'true';

    const where: string[] = [];
    const params: (string | number)[] = [];

    if (!includeArchived) {
      where.push(`p.status = 'ACTIVE'`);
    }
    if (category && category !== 'all') {
      where.push(`c.slug = ?`);
      params.push(category);
    }
    if (search) {
      where.push(`(p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)`);
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    let orderBy = 'p.featured DESC, p.reviewCount DESC, p.createdAt DESC';
    if (sort === 'price-asc') orderBy = 'p.price ASC';
    else if (sort === 'price-desc') orderBy = 'p.price DESC';
    else if (sort === 'newest') orderBy = 'p.createdAt DESC';

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [rows] = await db.query<ProductQueryRow[]>(
      `SELECT p.id, p.name, p.slug, p.categoryId, p.price, p.mrp, p.stock,
              p.rating, p.reviewCount, p.description, p.highlightsJson,
              p.imagesJson, p.commissionOverrideJson, p.status, p.featured,
              c.name AS categoryName, c.slug AS categorySlug
       FROM Product p
       LEFT JOIN Category c ON c.id = p.categoryId
       ${whereSql}
       ORDER BY ${orderBy}
       LIMIT 150`,
      params
    );

    return NextResponse.json(rows.map(mapProductRow));
  } catch (err) {
    console.error('GET /api/products error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to load products' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      id,
      name,
      category,
      price,
      mrp,
      stock,
      shortDescription,
      description,
      images,
      commissionOverridePercent,
    } = body;

    // Resolve categoryId by slug or fallback to first category
    const [catRows] = await db.query<CategoryLookupRow[]>(
      `SELECT id FROM Category WHERE slug = ? OR id = ? LIMIT 1`,
      [category ?? 'bio-product', category ?? '']
    );
    let categoryId = catRows[0]?.id;
    if (!categoryId) {
      const [fallback] = await db.query<CategoryLookupRow[]>(
        `SELECT id FROM Category LIMIT 1`
      );
      categoryId = fallback[0]?.id;
    }

    const now = new Date();
    const overrideJson =
      commissionOverridePercent !== undefined && commissionOverridePercent !== null && commissionOverridePercent !== ''
        ? JSON.stringify({ percent: Number(commissionOverridePercent) })
        : null;

    if (id) {
      await db.execute(
        `UPDATE Product
         SET name = ?, categoryId = ?, price = ?, mrp = ?, stock = ?,
             description = ?, imagesJson = ?, commissionOverrideJson = ?, updatedAt = ?
         WHERE id = ?`,
        [
          name,
          categoryId,
          Number(price),
          Number(mrp),
          Number(stock),
          description ?? shortDescription ?? '',
          JSON.stringify(images?.length ? images : ['/images/products/organic-fertilizer.svg']),
          overrideJson,
          now,
          id,
        ]
      );

      const [updated] = await db.query<ProductQueryRow[]>(
        `SELECT p.*, c.name AS categoryName, c.slug AS categorySlug
         FROM Product p LEFT JOIN Category c ON c.id = p.categoryId
         WHERE p.id = ? LIMIT 1`,
        [id]
      );
      return NextResponse.json(mapProductRow(updated[0]));
    }

    const newId = generateId('prd');
    const baseSlug = String(name ?? 'agri-product')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    await db.execute(
      `INSERT INTO Product
        (id, name, slug, categoryId, price, mrp, stock, rating, reviewCount,
         description, highlightsJson, imagesJson, commissionOverrideJson,
         status, featured, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, 4.6, 0, ?, ?, ?, ?, 'ACTIVE', 0, ?, ?)`,
      [
        newId,
        name,
        slug,
        categoryId,
        Number(price),
        Number(mrp),
        Number(stock),
        description ?? shortDescription ?? 'Certified Agronexa product.',
        JSON.stringify(['Certified agricultural input', 'Farmer trusted', 'Fast rural shipping']),
        JSON.stringify(images?.length ? images : ['/images/products/organic-fertilizer.svg']),
        overrideJson,
        now,
        now,
      ]
    );

    const [created] = await db.query<ProductQueryRow[]>(
      `SELECT p.*, c.name AS categoryName, c.slug AS categorySlug
       FROM Product p LEFT JOIN Category c ON c.id = p.categoryId
       WHERE p.id = ? LIMIT 1`,
      [newId]
    );

    return NextResponse.json(mapProductRow(created[0]), { status: 201 });
  } catch (err) {
    console.error('POST /api/products error:', err);
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Failed to save product' } },
      { status: 500 }
    );
  }
}
