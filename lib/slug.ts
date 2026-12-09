// lib/slug.ts
export function toProjectSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // special chars hataye
    .replace(/\s+/g, "-")         // spaces ko hyphen banaye
    .replace(/-+/g, "-");         // double hyphens clean kare
}