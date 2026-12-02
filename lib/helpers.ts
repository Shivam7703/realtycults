// PATH: lib/helpers.ts
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_NAME, verifySessionToken } from './auth';

export const MAX_IMAGES = 4;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
export const MAX_BROCHURE_SIZE = 10 * 1024 * 1024; // 10 MB

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// "a, b ,c" -> ["a","b","c"]
export const csv = (s: unknown): string[] =>
  String(s ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

export const toCsv = (s: unknown): string => csv(s).join(',');

/** Login cookie YA x-api-key header, dono me se ek chalega */
export function requireAuth(req: NextRequest): void {
  const key = process.env.API_KEY;
  const headerOk: boolean = !!key && req.headers.get('x-api-key') === key;
  const cookieOk: boolean = verifySessionToken(req.cookies.get(COOKIE_NAME)?.value);
  if (!headerOk && !cookieOk) {
    throw new HttpError(401, 'Unauthorized: login karein ya x-api-key bhejein');
  }
}

/** MySQL duplicate-key error? */
export function isDupEntry(e: unknown): boolean {
  return typeof e === 'object' && e !== null && (e as { code?: string }).code === 'ER_DUP_ENTRY';
}

/* ---------- Files ---------- */

function detectExt(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.subarray(0, 4).toString('hex') === '89504e47') return 'png';
  if (buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

export function getImageFiles(fd: FormData): File[] {
  return fd.getAll('images').filter((f): f is File => typeof f !== 'string' && f.size > 0);
}

export function getBrochureFile(fd: FormData): File | null {
  const f = fd.get('brochure');
  return f && typeof f !== 'string' && f.size > 0 ? f : null;
}

export async function saveImages(files: File[]): Promise<string[]> {
  if (files.length > MAX_IMAGES) throw new HttpError(422, `Maximum ${MAX_IMAGES} images allowed`);
  const dir = process.env.UPLOAD_DIR as string;
  await fs.mkdir(dir, { recursive: true });

  const saved: string[] = [];
  try {
    for (const f of files) {
      if (f.size > MAX_IMAGE_SIZE) throw new HttpError(422, 'Har image 5MB se chhoti honi chahiye');
      const buf = Buffer.from(await f.arrayBuffer());
      const ext = detectExt(buf);
      if (!ext) throw new HttpError(422, 'Sirf JPG, PNG ya WEBP images allowed hain');
      const name = `${crypto.randomUUID()}.${ext}`;
      await fs.writeFile(path.join(dir, name), buf);
      saved.push(name);
    }
  } catch (e) {
    await deleteImages(saved);
    throw e;
  }
  return saved;
}

/** PDF brochure save karta hai, file ka naam return karta hai */
export async function saveBrochure(file: File): Promise<string> {
  if (file.size > MAX_BROCHURE_SIZE) throw new HttpError(422, 'Brochure 10MB se chhoti honi chahiye');
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.subarray(0, 4).toString() !== '%PDF') throw new HttpError(422, 'Brochure sirf PDF honi chahiye');

  const dir = process.env.UPLOAD_DIR as string;
  await fs.mkdir(dir, { recursive: true });
  const name = `brochure-${crypto.randomUUID()}.pdf`;
  await fs.writeFile(path.join(dir, name), buf);
  return name;
}

export async function deleteImages(names: string[]): Promise<void> {
  for (const n of names) {
    try {
      await fs.unlink(path.join(process.env.UPLOAD_DIR as string, path.basename(n)));
    } catch {}
  }
}
export const deleteFiles = deleteImages; // images + brochure dono ke liye

/* ---------- Input parsing ---------- */

/** labels/values optional hain, par dono ki count same honi chahiye */
export function validateLabelsValues(labels: unknown, values: unknown): void {
  const l = csv(labels).length;
  const v = csv(values).length;
  if (l !== v) throw new HttpError(422, `labels (${l}) aur values (${v}) ki count same honi chahiye`);
}

/** ["1,2", "3"] -> [1,2,3] */
export function parseIdList(raw: unknown[]): number[] {
  const ids = raw
    .flatMap((v) => String(v).split(','))
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number);
  if (ids.some((n) => !Number.isInteger(n) || n <= 0)) throw new HttpError(422, 'Invalid id list');
  return Array.from(new Set(ids));
}

/** "" -> null, "5" -> 5 */
export function optionalId(v: FormDataEntryValue | null): number | null {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s) return null;
  const n = Number(s);
  if (!Number.isInteger(n) || n <= 0) throw new HttpError(422, 'Invalid option id');
  return n;
}

/** "" -> null, "8500000" -> 8500000 (rupees) */
export function optionalPrice(v: FormDataEntryValue | null): number | null {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s) return null;
  const n = Number(s);
  if (!Number.isInteger(n) || n <= 0) throw new HttpError(422, 'Starting price galat hai');
  return n;
}

// try/catch wrapper for route handlers
export function handle<C = unknown>(
  fn: (req: NextRequest, ctx: C) => Promise<NextResponse>
): (req: NextRequest, ctx: C) => Promise<NextResponse> {
  return async (req, ctx) => {
    try {
      return await fn(req, ctx);
    } catch (e) {
      if (e instanceof HttpError) {
        return NextResponse.json({ error: e.message }, { status: e.status });
      }
      console.error(e);
      return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
  };
}
