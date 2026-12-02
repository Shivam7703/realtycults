// PATH: types/project.ts
import type { RowDataPacket } from 'mysql2';

/* ---------- Filter options ---------- */

export type FilterType = 'location' | 'category' | 'size' | 'status' | 'price';

/** MySQL `filter_options` table ki ek row */
export interface FilterOptionRow extends RowDataPacket {
  id: number;
  type: FilterType;
  label: string;
  min_value: number | null; // price range (rupees)
  max_value: number | null;
  sort_order: number;
}

export interface FilterOptionDTO {
  id: number;
  type: FilterType;
  label: string;
  min_value: number | null;
  max_value: number | null;
  sort_order: number;
}

/** Type ke hisaab se grouped options: { location: [...], category: [...], ... } */
export type FilterGroups = Record<FilterType, FilterOptionDTO[]>;

/** Page par select kiye hue filter ids */
export type SelectedFilters = Record<FilterType, number[]>;

export interface OptionRef {
  id: number;
  label: string;
}

/* ---------- Projects ---------- */

/** MySQL `projects` table ki ek row (+ join se aaye labels) */
export interface ProjectRow extends RowDataPacket {
  id: number;
  title: string;
  labels: string;
  label_values: string;
  description: string | null;
  highlights: string | null;
  images: string;
  location_id: number | null;
  category_id: number | null;
  status_id: number | null;
  starting_price: number | null; // rupees
  developer_name: string | null;
  brochure: string | null;
  created_at: Date;
  updated_at: Date;
  location_label?: string | null;
  category_label?: string | null;
  status_label?: string | null;
}

export interface ProjectDetail {
  label: string;
  value: string;
}

/** API response me ek project */
export interface ProjectDTO {
  id: number;
  title: string;
  location: OptionRef | null;
  category: OptionRef | null;
  status: OptionRef | null;
  sizes: OptionRef[];
  starting_price: number | null; // rupees
  developer_name: string | null;
  brochure: string | null; // full URL
  details: ProjectDetail[];
  description: string | null;
  highlights: string[];
  images: string[]; // full URLs
  raw: { labels: string; values: string; highlights: string | null };
  created_at: Date;
  updated_at: Date;
}

/** [id] route ka context */
export interface IdRouteCtx {
  params: Promise<{ id: string }>;
}

export interface ApiError {
  error: string;
}
