// PATH: app/api/filter-options/route.ts
import { NextResponse } from 'next/server';
import { pool } from '../../../lib/db';
import { handle, requireAuth, HttpError, isDupEntry } from '../../../lib/helpers';
import { getFilterOptions, getFilterOption, isFilterType, cleanOptionFields } from '../../../lib/projects';
import type { ResultSetHeader } from 'mysql2';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET /api/filter-options -> { data: { location: [...], category: [...], size: [...], status: [...], price: [...] } }
export const GET = handle(async () => {
  return NextResponse.json({ data: await getFilterOptions() });
});

// POST /api/filter-options  body(JSON): { type, label, min_value?, max_value?, sort_order? }
// send min_value/max_value for price in rupees
export const POST = handle(async (req) => {
  requireAuth(req);
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) throw new HttpError(422, 'Send JSON body');
  if (!isFilterType(body.type)) throw new HttpError(422, 'type: location | category | size | status | price');

  const f = cleanOptionFields(body.type, body);
  try {
    const [res] = await pool.execute<ResultSetHeader>(
      'INSERT INTO filter_options (type, label, min_value, max_value, sort_order) VALUES (?, ?, ?, ?, ?)',
      [body.type, f.label, f.min_value, f.max_value, f.sort_order]
    );
    return NextResponse.json({ data: await getFilterOption(String(res.insertId)) }, { status: 201 });
  } catch (e) {
    if (isDupEntry(e)) throw new HttpError(409, 'This option already exists for this type');
    throw e;
  }
});