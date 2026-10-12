/**
 * Pure catalog query helpers. Client-safe: this module must not import
 * server-api, which reads httpOnly cookies.
 */

export interface CatalogQuery {
  q: string;
  category: string;
  medium: string;
  year: string;
  artist: string;
  minPrice: string;
  maxPrice: string;
  sort: SortKey;
  page: number;
  limit: number;
  since: string;
}

export type SortKey = 'recent' | 'price_asc' | 'price_desc' | 'artist';

export const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'recent', label: 'Recently Added' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'artist', label: 'Artist A–Z' },
];

export type SearchParamValue = string | string[] | undefined;
export type SearchParamsRecord = Record<string, SearchParamValue>;

const KEYS: Array<keyof CatalogQuery> = [
  'q', 'category', 'medium', 'year', 'artist', 'minPrice', 'maxPrice', 'sort', 'page', 'limit', 'since',
];

function first(value: SearchParamValue): string {
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
}

function positiveInt(value: string, fallback: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(Math.floor(parsed), max);
}

function sortKeyOf(value: string): SortKey {
  return SORT_OPTIONS.some((option) => option.value === value) ? (value as SortKey) : 'recent';
}

export const DEFAULT_QUERY: CatalogQuery = {
  q: '', category: '', medium: '', year: '', artist: '', minPrice: '', maxPrice: '',
  sort: 'recent', page: 1, limit: 12, since: '',
};

export function parseCatalogQuery(params: SearchParamsRecord): CatalogQuery {
  return {
    q: first(params.q).trim(),
    category: first(params.category).trim(),
    medium: first(params.medium).trim(),
    year: first(params.year).trim(),
    artist: first(params.artist).trim(),
    minPrice: first(params.minPrice).trim(),
    maxPrice: first(params.maxPrice).trim(),
    sort: sortKeyOf(first(params.sort)),
    page: positiveInt(first(params.page), 1, 1000),
    limit: positiveInt(first(params.limit), DEFAULT_QUERY.limit, 48),
    since: first(params.since).trim(),
  };
}

/** Only the keys the backend reads, and never an empty one. */
export function toApiQuery(query: CatalogQuery): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const key of KEYS) {
    const value = query[key];
    if (value === '' || value === null || value === undefined) continue;
    if (key === 'page' && value === 1) continue;
    out[key] = value;
  }
  return out;
}

/**
 * Builds a URL for the same route with some facets changed. Any key set to ''
 * is dropped, and a facet change always resets to page 1, otherwise a click on
 * "Sculpture" would land on page 4 of Painting.
 */
export function catalogHref(
  current: CatalogQuery,
  overrides: Partial<CatalogQuery>,
  pathname = '/discover'
): string {
  const next: CatalogQuery = { ...current, ...overrides };
  if (!('page' in overrides)) next.page = 1;
  const search = new URLSearchParams();
  for (const key of KEYS) {
    const value = next[key];
    if (value === '' || value === null || value === undefined) continue;
    if (key === 'page' && value === 1) continue;
    if (key === 'limit') continue;
    search.set(key, String(value));
  }
  const serialized = search.toString();
  return serialized ? `${pathname}?${serialized}` : pathname;
}

export interface FilterChip {
  key: keyof CatalogQuery;
  label: string;
  value: string;
}

const CHIP_LABELS: Partial<Record<keyof CatalogQuery, string>> = {
  q: 'Search',
  category: 'Category',
  medium: 'Medium',
  year: 'Year',
  artist: 'Artist',
  minPrice: 'Min price',
  maxPrice: 'Max price',
  since: 'Added since',
};

/** The active facets, so the UI can show and clear exactly what is filtering. */
export function activeChips(query: CatalogQuery): FilterChip[] {
  const chips: FilterChip[] = [];
  for (const key of KEYS) {
    const label = CHIP_LABELS[key];
    const value = query[key];
    if (!label || value === '' || value === null) continue;
    chips.push({ key, label, value: key === 'minPrice' || key === 'maxPrice' ? `$${Number(value).toLocaleString()}` : String(value) });
  }
  return chips;
}

export function hasActiveFilters(query: CatalogQuery): boolean {
  return Boolean(query.q || query.category || query.medium || query.year || query.artist || query.minPrice || query.maxPrice || query.since);
}

/** Formats a backend price range into the bands shown under "Shop by price". */
export const PRICE_BANDS: Array<{ label: string; minPrice: string; maxPrice: string }> = [
  { label: 'Under $500', minPrice: '', maxPrice: '500' },
  { label: '$500 – $1,000', minPrice: '500', maxPrice: '1000' },
  { label: '$1,000 – $2,000', minPrice: '1000', maxPrice: '2000' },
  { label: '$2,000 – $10,000', minPrice: '2000', maxPrice: '10000' },
  { label: 'Over $10,000', minPrice: '10000', maxPrice: '' },
];

/** ISO date `days` before `now`, used by the home "New this week" slice. */
export function daysAgo(days: number, now = new Date()): string {
  const date = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return date.toISOString();
}
