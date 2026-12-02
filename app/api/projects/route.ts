// PATH: app/api/projects/route.ts
import { NextResponse } from 'next/server';
import {
  handle, requireAuth, HttpError, getImageFiles, getBrochureFile, saveImages, saveBrochure,
  deleteFiles, toCsv, validateLabelsValues, parseIdList, optionalId, optionalPrice, MAX_IMAGES,
} from '../../../lib/helpers';
import {
  getProjects, getProject, parseFilters, insertProject, assertOptionTypes,
} from '../../../lib/projects';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET /api/projects?location=1&location=2&category=3&size=4&status=1&price=2
// (ek filter ke andar OR, alag filters ke beech AND)
export const GET = handle(async (req) => {
  const sp = req.nextUrl.searchParams;
  const filters = parseFilters((k) => sp.getAll(k));
  return NextResponse.json({ data: await getProjects(filters) });
});

// POST /api/projects (multipart/form-data) -> create
export const POST = handle(async (req) => {
  requireAuth(req);
  const fd = await req.formData();

  const title = String(fd.get('title') ?? '').trim();
  const labels = String(fd.get('labels') ?? '');
  const values = String(fd.get('values') ?? '');
  const description = String(fd.get('description') ?? '').trim();
  const highlights = String(fd.get('highlights') ?? '');
  const developer = String(fd.get('developer_name') ?? '').trim();
  const locationId = optionalId(fd.get('location_id'));
  const categoryId = optionalId(fd.get('category_id'));
  const statusId = optionalId(fd.get('status_id'));
  const price = optionalPrice(fd.get('starting_price'));
  const sizeIds = parseIdList(fd.getAll('size_ids'));
  const files = getImageFiles(fd);
  const brochureFile = getBrochureFile(fd);

  if (!title) throw new HttpError(422, 'title required');
  validateLabelsValues(labels, values);
  if (locationId === null) throw new HttpError(422, 'location_id required');
  if (categoryId === null) throw new HttpError(422, 'category_id required');
  if (statusId === null) throw new HttpError(422, 'status_id required');
  if (price === null) throw new HttpError(422, 'starting_price required (rupees me)');
  if (sizeIds.length < 1) throw new HttpError(422, 'size_ids required (kam se kam 1)');
  if (!developer) throw new HttpError(422, 'developer_name required');
  if (files.length < 1 || files.length > MAX_IMAGES) {
    throw new HttpError(422, `1 se ${MAX_IMAGES} images upload karein`);
  }

  await assertOptionTypes([
    { id: locationId, type: 'location' },
    { id: categoryId, type: 'category' },
    { id: statusId, type: 'status' },
    ...sizeIds.map((id) => ({ id, type: 'size' as const })),
  ]);

  const created: string[] = [];
  try {
    const imageNames = await saveImages(files);
    created.push(...imageNames);
    let brochure: string | null = null;
    if (brochureFile) {
      brochure = await saveBrochure(brochureFile);
      created.push(brochure);
    }

    const newId = await insertProject(
      {
        title,
        labels: toCsv(labels),
        label_values: toCsv(values),
        description,
        highlights: toCsv(highlights),
        images: imageNames.join(','),
        location_id: locationId,
        category_id: categoryId,
        status_id: statusId,
        starting_price: price,
        developer_name: developer,
        brochure,
      },
      sizeIds
    );
    return NextResponse.json({ data: await getProject(String(newId)) }, { status: 201 });
  } catch (e) {
    await deleteFiles(created); // kuch fail hua to uploaded files hata do
    throw e;
  }
});
