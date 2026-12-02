// PATH: app/api/filter-options/[id]/route.ts
import { NextResponse } from 'next/server';
import type { RowDataPacket } from 'mysql2';
import { pool } from '../../../../lib/db';
import { handle, requireAuth, HttpError, isDupEntry } from '../../../../lib/helpers';
import { getFilterOption, cleanOptionFields } from '../../../../lib/projects';
import type { IdRouteCtx } from '../../../../types/project';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// PUT /api/filter-options/:id  body(JSON): { label?, min_value?, max_value?, sort_order? }  (type change nahi hota)
export const PUT = handle<IdRouteCtx>(async (req, { params }) => {
  requireAuth(req);
  const { id } = await params;
  const old = await getFilterOption(id);
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) throw new HttpError(422, 'JSON body bhejo');

  const merged: Record<string, unknown> = {
    label: 'label' in body ? body.label : old.label,
    sort_order: 'sort_order' in body ? body.sort_order : old.sort_order,
    min_value: 'min_value' in body ? body.min_value : old.min_value,
    max_value: 'max_value' in body ? body.max_value : old.max_value,
  };
  const f = cleanOptionFields(old.type, merged);

  try {
    await pool.execute(
      'UPDATE filter_options SET label=?, min_value=?, max_value=?, sort_order=? WHERE id=?',
      [f.label, f.min_value, f.max_value, f.sort_order, old.id]
    );
  } catch (e) {
    if (isDupEntry(e)) throw new HttpError(409, 'Ye option is type me pehle se hai');
    throw e;
  }
  return NextResponse.json({ data: await getFilterOption(id) });
});

// DELETE /api/filter-options/:id  (agar koi project use kar raha ho to 409)
export const DELETE = handle<IdRouteCtx>(async (req, { params }) => {
  requireAuth(req);
  const { id } = await params;
  const old = await getFilterOption(id);

  const [rows] = await pool.execute<RowDataPacket[]>(
    `SELECT
       (SELECT COUNT(*) FROM projects WHERE location_id = ? OR category_id = ? OR status_id = ?) +
       (SELECT COUNT(*) FROM project_sizes WHERE option_id = ?) AS n`,
    [old.id, old.id, old.id, old.id]
  );
  const used = Number(rows[0].n);
  if (used > 0) {
    throw new HttpError(409, `${used} project is option ko use kar rahe hain. Pehle unme ye option badlo.`);
  }

  await pool.execute('DELETE FROM filter_options WHERE id = ?', [old.id]);
  return NextResponse.json({ message: 'Deleted' });
});
