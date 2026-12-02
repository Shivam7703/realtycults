// PATH: lib/constants.ts
import type { FilterType } from '../types/project';

export const FILTER_TYPES: FilterType[] = ['location', 'category', 'size', 'status', 'price'];

export const FILTER_TITLES: Record<FilterType, string> = {
  location: 'Location',
  category: 'Property Category',
  size: 'Available Sizes',
  status: 'Project Status',
  price: 'Starting Price',
};
