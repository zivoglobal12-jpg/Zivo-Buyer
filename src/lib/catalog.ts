import { cache } from 'react';
import { apiData, apiList, isApiError } from './server-api';
import { facetLabel } from './format';
import type { CatalogQuery } from './catalog-query';
import { toApiQuery } from './catalog-query';
import type { Artwork, ArtistSummary, CategoryTile, Facets, Pagination, Promotion } from './types';

/**
 * Server-side catalog reads. These throw when the storefront API is down or
 * returns a failure — a page must fall into its error boundary rather than
 * quietly render a placeholder artwork.
 */

export interface CatalogResult {
  items: Artwork[];
  pagination: Pagination;
}

const EMPTY_PAGINATION: Pagination = { page: 1, limit: 12, total: 0, totalPages: 1, hasMore: false };

export async function getCatalogArtworks(query: CatalogQuery): Promise<CatalogResult> {
  const { items, pagination } = await apiList<Artwork>('/buyer/artworks', { query: toApiQuery(query) });
  return {
    items: items ?? [],
    pagination: { ...EMPTY_PAGINATION, limit: query.limit, ...pagination },
  };
}

/** Null means "no such artwork", which the caller turns into a 404. */
export const findArtwork = cache(async (id: string): Promise<Artwork | null> => {
  try {
    return await apiData<Artwork>(`/buyer/artworks/${encodeURIComponent(id)}`, { auth: 'optional' });
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  }
});

export function getFacets(): Promise<Facets> {
  return apiData<Facets>('/buyer/facets');
}

export async function getArtists(): Promise<ArtistSummary[]> {
  const { items } = await apiList<ArtistSummary>('/buyer/artists');
  return items ?? [];
}

export async function getPromotions(): Promise<Promotion[]> {
  const data = await apiData<Promotion | Promotion[]>('/buyer-offers/active');
  return Array.isArray(data) ? data : [data];
}

export async function getCategoryTiles(): Promise<CategoryTile[]> {
  const [{ items }, facets] = await Promise.all([
    apiList<CategoryTile & { isActive?: boolean }>('/metadata', { query: { type: 'category' } }),
    getFacets(),
  ]);

  // A tile the buyer cannot buy from is worse than no tile: match the admin's
  // labels against categories that actually have artworks and use the stored
  // spelling, so /discover?category=… is guaranteed to filter.
  const matched = new Map<string, string>();
  const tiles: CategoryTile[] = [];
  for (const tile of items ?? []) {
    const key = String(tile.value).toLowerCase();
    const live = facets.categories.find((facet) => facet.value.toLowerCase() === key);
    if (!live || matched.has(key)) continue;
    matched.set(key, live.value);
    tiles.push({ _id: tile._id, label: tile.label, value: live.value, imageUrl: tile.imageUrl, count: live.count });
  }

  // Stocked categories the admin never made a tile for still deserve a place.
  for (const facet of facets.categories) {
    if (matched.has(facet.value.toLowerCase())) continue;
    tiles.push({
      _id: `facet:${facet.value}`,
      label: facetLabel(facet.value),
      value: facet.value,
      imageUrl: facet.imageUrl,
      count: facet.count,
    });
  }

  return tiles;
}

/**
 * More work by the same artist, topped up with the category so the row is
 * never half-empty on a single-piece collection.
 */
export async function getRelatedArtworks(artwork: Artwork, count = 4): Promise<Artwork[]> {
  const [byArtist, byCategory] = await Promise.all([
    getCatalogArtworks({ ...RELATED_BASE, artist: artwork.artistName, limit: count + 1 }),
    getCatalogArtworks({ ...RELATED_BASE, category: artwork.category, limit: count + 1 }),
  ]);

  const seen = new Set([artwork._id]);
  const related: Artwork[] = [];
  for (const candidate of [...byArtist.items, ...byCategory.items]) {
    if (seen.has(candidate._id)) continue;
    seen.add(candidate._id);
    related.push(candidate);
    if (related.length === count) break;
  }
  return related;
}

const RELATED_BASE: CatalogQuery = {
  q: '', category: '', medium: '', year: '', artist: '', minPrice: '', maxPrice: '',
  sort: 'recent', page: 1, limit: 5, since: '',
};
