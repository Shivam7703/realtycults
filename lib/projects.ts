// PATH: lib/projects.ts
// Server-only: DB queries (public pages aur API routes dono yahin se data lete hain)
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import type { PoolConnection } from 'mysql2/promise';
import { pool } from './db';
import { csv, HttpError } from './helpers';
import { FILTER_TYPES } from './constants';
import type {
  FilterGroups,
  FilterOptionDTO,
  FilterOptionRow,
  FilterType,
  OptionRef,
  ProjectDTO,
  ProjectRow,
  SelectedFilters,
} from '../types/project';

const toNum = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));

/* ================= Filter options ================= */

export function isFilterType(v: unknown): v is FilterType {
  return typeof v === 'string' && (FILTER_TYPES as string[]).includes(v);
}

function toOptionDTO(r: FilterOptionRow): FilterOptionDTO {
  return {
    id: r.id,
    type: r.type,
    label: r.label,
    min_value: toNum(r.min_value),
    max_value: toNum(r.max_value),
    sort_order: Number(r.sort_order),
  };
}

export async function getFilterOptions(): Promise<FilterGroups> {
  const [rows] = await pool.query<FilterOptionRow[]>(
    'SELECT * FROM filter_options ORDER BY sort_order ASC, label ASC'
  );
  const groups: FilterGroups = { location: [], category: [], size: [], status: [], price: [] };
  for (const r of rows) groups[r.type].push(toOptionDTO(r));
  return groups;
}

export async function getFilterOption(id: string): Promise<FilterOptionDTO> {
  if (!/^\d+$/.test(id)) throw new HttpError(404, 'Option not found');
  const [rows] = await pool.execute<FilterOptionRow[]>('SELECT * FROM filter_options WHERE id = ?', [id]);
  if (!rows.length) throw new HttpError(404, 'Option not found');
  return toOptionDTO(rows[0]);
}

function numOrNull(v: unknown, name: string): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new HttpError(422, `${name} galat hai`);
  return Math.round(n);
}

export interface OptionFields {
  label: string;
  min_value: number | null;
  max_value: number | null;
  sort_order: number;
}

/** Option ke fields validate + clean karta hai */
export function cleanOptionFields(type: FilterType, body: Record<string, unknown>): OptionFields {
  const label = String(body.label ?? '').trim();
  if (!label) throw new HttpError(422, 'label zaroori hai');
  if (label.length > 120) throw new HttpError(422, 'label bahut lamba hai (max 120)');

  const sort = body.sort_order === undefined || body.sort_order === '' || body.sort_order === null
    ? 0
    : Number(body.sort_order);
  if (!Number.isInteger(sort)) throw new HttpError(422, 'sort_order number hona chahiye');

  let min: number | null = null;
  let max: number | null = null;
  if (type === 'price') {
    min = numOrNull(body.min_value, 'min_value');
    max = numOrNull(body.max_value, 'max_value');
    if (min === null && max === null) {
      throw new HttpError(422, 'Price range me min ya max me se kam se kam ek value do');
    }
    if (min !== null && max !== null && min >= max) {
      throw new HttpError(422, 'min_value, max_value se chhoti honi chahiye');
    }
  }
  return { label, min_value: min, max_value: max, sort_order: sort };
}

/** Check: diye gaye ids sach me us type ke options hain (jaise location_id me size ka id na ho) */
export async function assertOptionTypes(checks: { id: number | null; type: FilterType }[]): Promise<void> {
  const ids = Array.from(new Set(checks.filter((c) => c.id !== null).map((c) => c.id as number)));
  if (!ids.length) return;
  const [rows] = await pool.query<FilterOptionRow[]>('SELECT id, type FROM filter_options WHERE id IN (?)', [ids]);
  const found = new Map<number, FilterType>(rows.map((r) => [r.id, r.type]));
  for (const c of checks) {
    if (c.id !== null && found.get(c.id) !== c.type) throw new HttpError(422, `Invalid ${c.type} option`);
  }
}

/* ================= Projects: read ================= */

const toIds = (vals: string[]): number[] =>
  Array.from(
    new Set(
      vals
        .flatMap((v) => v.split(','))
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0)
    )
  );

/** Query params se filters. Page: (k) => [...], API: (k) => searchParams.getAll(k) */
export function parseFilters(get: (key: string) => string[]): SelectedFilters {
  return {
    location: toIds(get('location')),
    category: toIds(get('category')),
    size: toIds(get('size')),
    status: toIds(get('status')),
    price: toIds(get('price')),
  };
}

interface SizeRow extends RowDataPacket {
  project_id: number;
  id: number;
  label: string;
}

function ref(id: number | null, label: string | null | undefined): OptionRef | null {
  return id !== null && id !== undefined && label ? { id, label } : null;
}

function toDTO(row: ProjectRow, sizes: OptionRef[]): ProjectDTO {
  const labels = csv(row.labels);
  const values = csv(row.label_values);
  const base = process.env.IMAGE_BASE_URL ?? '';
  return {
    id: row.id,
    title: row.title,
    location: ref(row.location_id, row.location_label),
    category: ref(row.category_id, row.category_label),
    status: ref(row.status_id, row.status_label),
    sizes,
    starting_price: toNum(row.starting_price),
    developer_name: row.developer_name,
    brochure: row.brochure ? base + row.brochure : null,
    details: labels.map((label, i) => ({ label, value: values[i] ?? '' })),
    description: row.description,
    highlights: csv(row.highlights),
    images: csv(row.images).map((f) => base + f),
    raw: { labels: row.labels, values: row.label_values, highlights: row.highlights },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

const NO_FILTERS: SelectedFilters = { location: [], category: [], size: [], status: [], price: [] };

async function fetchProjects(sel: SelectedFilters, onlyId?: number): Promise<ProjectDTO[]> {
  const where: string[] = [];
  const params: unknown[] = [];

  if (onlyId !== undefined) {
    where.push('p.id = ?');
    params.push(onlyId);
  }
  if (sel.location.length) {
    where.push('p.location_id IN (?)');
    params.push(sel.location);
  }
  if (sel.category.length) {
    where.push('p.category_id IN (?)');
    params.push(sel.category);
  }
  if (sel.status.length) {
    where.push('p.status_id IN (?)');
    params.push(sel.status);
  }
  if (sel.size.length) {
    where.push('EXISTS (SELECT 1 FROM project_sizes ps WHERE ps.project_id = p.id AND ps.option_id IN (?))');
    params.push(sel.size);
  }
  if (sel.price.length) {
    const [ranges] = await pool.query<FilterOptionRow[]>(
      "SELECT * FROM filter_options WHERE type = 'price' AND id IN (?)",
      [sel.price]
    );
    const parts: string[] = [];
    for (const r of ranges) {
      const min = toNum(r.min_value) ?? 0;
      const max = toNum(r.max_value);
      if (max === null) {
        parts.push('(p.starting_price >= ?)');
        params.push(min);
      } else {
        parts.push('(p.starting_price >= ? AND p.starting_price < ?)');
        params.push(min, max);
      }
    }
    if (parts.length) where.push(`(${parts.join(' OR ')})`);
  }

  const sql = `
    SELECT p.*, l.label AS location_label, c.label AS category_label, s.label AS status_label
    FROM projects p
    LEFT JOIN filter_options l ON l.id = p.location_id
    LEFT JOIN filter_options c ON c.id = p.category_id
    LEFT JOIN filter_options s ON s.id = p.status_id
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY p.id DESC`;

  const [rows] = await pool.query<ProjectRow[]>(sql, params);
  if (!rows.length) return [];

  const [sizeRows] = await pool.query<SizeRow[]>(
    `SELECT ps.project_id, o.id, o.label
     FROM project_sizes ps JOIN filter_options o ON o.id = ps.option_id
     WHERE ps.project_id IN (?) ORDER BY o.sort_order, o.label`,
    [rows.map((r) => r.id)]
  );
  const sizesByProject = new Map<number, OptionRef[]>();
  for (const s of sizeRows) {
    const list = sizesByProject.get(s.project_id) ?? [];
    list.push({ id: s.id, label: s.label });
    sizesByProject.set(s.project_id, list);
  }

  return rows.map((r) => toDTO(r, sizesByProject.get(r.id) ?? []));
}

/** Filters ke saath (ya bina) saare projects. Ek filter ke andar OR, alag filters ke beech AND */
export async function getProjects(filters: SelectedFilters = NO_FILTERS): Promise<ProjectDTO[]> {
  return fetchProjects(filters);
}

export async function getProject(id: string): Promise<ProjectDTO | null> {
  if (!/^\d+$/.test(id)) return null;
  const list = await fetchProjects(NO_FILTERS, Number(id));
  return list[0] ?? null;
}

/* ================= Projects: write ================= */

export interface ProjectInput {
  title: string;
  labels: string;
  label_values: string;
  description: string;
  highlights: string;
  images: string;
  location_id: number | null;
  category_id: number | null;
  status_id: number | null;
  starting_price: number | null;
  developer_name: string | null;
  brochure: string | null;
}

async function setSizes(conn: PoolConnection, projectId: number, optionIds: number[]): Promise<void> {
  await conn.execute('DELETE FROM project_sizes WHERE project_id = ?', [projectId]);
  if (optionIds.length) {
    await conn.query('INSERT INTO project_sizes (project_id, option_id) VALUES ?', [
      optionIds.map((o) => [projectId, o]),
    ]);
  }
}

export async function insertProject(input: ProjectInput, sizeIds: number[]): Promise<number> {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [res] = await conn.execute<ResultSetHeader>(
      `INSERT INTO projects
        (title, labels, label_values, description, highlights, images,
         location_id, category_id, status_id, starting_price, developer_name, brochure)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.title, input.labels, input.label_values, input.description, input.highlights, input.images,
        input.location_id, input.category_id, input.status_id, input.starting_price,
        input.developer_name, input.brochure,
      ]
    );
    await setSizes(conn, res.insertId, sizeIds);
    await conn.commit();
    return res.insertId;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

/** sizeIds = null -> sizes jaisi hain waisi rahengi */
export async function updateProject(id: number, input: ProjectInput, sizeIds: number[] | null): Promise<void> {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute(
      `UPDATE projects SET
         title=?, labels=?, label_values=?, description=?, highlights=?, images=?,
         location_id=?, category_id=?, status_id=?, starting_price=?, developer_name=?, brochure=?
       WHERE id=?`,
      [
        input.title, input.labels, input.label_values, input.description, input.highlights, input.images,
        input.location_id, input.category_id, input.status_id, input.starting_price,
        input.developer_name, input.brochure, id,
      ]
    );
    if (sizeIds !== null) await setSizes(conn, id, sizeIds);
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}
