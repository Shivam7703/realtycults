// PATH: app/api/projects/[id]/route.ts
import { NextResponse } from 'next/server';
import { pool } from '../../../../lib/db';
import {
  handle, requireAuth, HttpError, getImageFiles, getBrochureFile, saveImages, saveBrochure,
  deleteFiles, toCsv, csv, validateLabelsValues, parseIdList, optionalId, optionalPrice,
} from '../../../../lib/helpers';
import { getProject, updateProject, assertOptionTypes } from '../../../../lib/projects';
import type { IdRouteCtx, ProjectRow } from '../../../../types/project';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function findRow(id: string): Promise<ProjectRow> {
  if (!/^\d+$/.test(id)) throw new HttpError(404, 'Project not found');
  const [rows] = await pool.execute<ProjectRow[]>('SELECT * FROM projects WHERE id = ?', [id]);
  if (!rows.length) throw new HttpError(404, 'Project not found');
  return rows[0];
}

// GET /api/projects/:id
export const GET = handle<IdRouteCtx>(async (_req, { params }) => {
  const { id } = await params;
  const project = await getProject(id);
  if (!project) throw new HttpError(404, 'Project not found');
  return NextResponse.json({ data: project });
});

// PUT /api/projects/:id (multipart/form-data)
// Sirf bheje gaye fields update hote hain.
// images bheji -> purani sab replace | brochure bheji -> replace | remove_brochure=1 -> hata do
// size_ids bheji -> sizes replace (comma-separated ids)
export const PUT = handle<IdRouteCtx>(async (req, { params }) => {
  requireAuth(req);
  const { id } = await params;
  const old = await findRow(id);
  const fd = await req.formData();

  const title = fd.has('title') ? String(fd.get('title')).trim() : old.title;
  const labels = fd.has('labels') ? toCsv(fd.get('labels')) : old.labels;
  const values = fd.has('values') ? toCsv(fd.get('values')) : old.label_values;
  const description = fd.has('description') ? String(fd.get('description')).trim() : old.description ?? '';
  const highlights = fd.has('highlights') ? toCsv(fd.get('highlights')) : old.highlights ?? '';

  const sent = (k: string): boolean => fd.has(k);
  const locationId = sent('location_id') ? optionalId(fd.get('location_id')) : old.location_id;
  const categoryId = sent('category_id') ? optionalId(fd.get('category_id')) : old.category_id;
  const statusId = sent('status_id') ? optionalId(fd.get('status_id')) : old.status_id;
  const price = sent('starting_price')
    ? optionalPrice(fd.get('starting_price'))
    : old.starting_price === null ? null : Number(old.starting_price);
  const developer = sent('developer_name') ? String(fd.get('developer_name')).trim() : old.developer_name;
  const sizeIds = sent('size_ids') ? parseIdList(fd.getAll('size_ids')) : null;

  if (!title) throw new HttpError(422, 'title khali nahi ho sakta');
  validateLabelsValues(labels, values);
  if (sent('location_id') && locationId === null) throw new HttpError(422, 'location_id khali nahi ho sakta');
  if (sent('category_id') && categoryId === null) throw new HttpError(422, 'category_id khali nahi ho sakta');
  if (sent('status_id') && statusId === null) throw new HttpError(422, 'status_id khali nahi ho sakta');
  if (sent('starting_price') && price === null) throw new HttpError(422, 'starting_price khali nahi ho sakta');
  if (sent('developer_name') && !developer) throw new HttpError(422, 'developer_name khali nahi ho sakta');
  if (sizeIds !== null && sizeIds.length < 1) throw new HttpError(422, 'Kam se kam 1 size chahiye');

  await assertOptionTypes([
    { id: locationId, type: 'location' },
    { id: categoryId, type: 'category' },
    { id: statusId, type: 'status' },
    ...(sizeIds ?? []).map((sid) => ({ id: sid, type: 'size' as const })),
  ]);

  const files = getImageFiles(fd);
  const newBrochureFile = getBrochureFile(fd);
  const removeBrochure = fd.get('remove_brochure') === '1';

  const created: string[] = [];
  let images = old.images;
  let brochure = old.brochure;
  try {
    if (files.length) {
      const names = await saveImages(files);
      created.push(...names);
      images = names.join(',');
    }
    if (newBrochureFile) {
      brochure = await saveBrochure(newBrochureFile);
      created.push(brochure);
    } else if (removeBrochure) {
      brochure = null;
    }

    await updateProject(
      Number(id),
      {
        title,
        labels,
        label_values: values,
        description,
        highlights,
        images,
        location_id: locationId,
        category_id: categoryId,
        status_id: statusId,
        starting_price: price,
        developer_name: developer,
        brochure,
      },
      sizeIds
    );
  } catch (e) {
    await deleteFiles(created);
    throw e;
  }

  // jo files replace/remove hui unhe server se hata do
  const stale: string[] = [];
  if (files.length) stale.push(...csv(old.images));
  if (old.brochure && brochure !== old.brochure) stale.push(old.brochure);
  await deleteFiles(stale);

  return NextResponse.json({ data: await getProject(id) });
});

// DELETE /api/projects/:id
export const DELETE = handle<IdRouteCtx>(async (req, { params }) => {
  requireAuth(req);
  const { id } = await params;
  const old = await findRow(id);
  await pool.execute('DELETE FROM projects WHERE id = ?', [old.id]); // project_sizes cascade
  await deleteFiles([...csv(old.images), ...(old.brochure ? [old.brochure] : [])]);
  return NextResponse.json({ message: 'Deleted' });
});
