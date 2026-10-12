'use client';

import { useState } from 'react';
import { ProductCard } from '../ProductCard';
import { toApiQuery, type CatalogQuery } from '@/lib/catalog-query';
import type { Artwork, Pagination } from '@/lib/types';

interface LoadMoreArtworksProps {
  query: CatalogQuery;
  pagination: Pagination;
}

/**
 * Fetches further result pages through the catalog route handler. The parent
 * remounts this with a key when the filters change, so its accumulated pages
 * can never be shown under a stale filter set.
 */
export function LoadMoreArtworks({ query, pagination }: LoadMoreArtworksProps) {
  const [items, setItems] = useState<Artwork[]>([]);
  const [page, setPage] = useState(pagination.page);
  const [hasMore, setHasMore] = useState(pagination.hasMore);
  const [state, setState] = useState<{ status: 'idle' | 'loading' | 'error'; message?: string }>({ status: 'idle' });

  const loadNext = async () => {
    setState({ status: 'loading' });
    const next = page + 1;
    const search = new URLSearchParams(
      Object.entries(toApiQuery({ ...query, page: next })).map(([key, value]) => [key, String(value)])
    );

    try {
      const response = await fetch(`/api/catalog/artworks?${search.toString()}`, { cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok || payload?.success === false) {
        throw new Error(payload?.message || 'Could not load more artworks.');
      }
      setItems((current) => [...current, ...(payload.data ?? [])]);
      setPage(next);
      setHasMore(Boolean(payload.pagination?.hasMore));
      setState({ status: 'idle' });
    } catch (error) {
      setState({
        status: 'error',
        message: error instanceof Error ? error.message : 'Could not load more artworks.',
      });
    }
  };

  return (
    <>
      {items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12 pb-4">
          {items.map((artwork, index) => (
            <ProductCard key={`${artwork._id}-${index}`} artwork={artwork} />
          ))}
        </div>
      )}

      <div className="mb-20 mt-10 flex flex-col items-center gap-3">
        {state.status === 'error' && (
          <p role="alert" className="max-w-md border-l-2 border-wine bg-parchment px-4 py-2 text-center text-sm text-wine">
            {state.message}
          </p>
        )}
        {hasMore ? (
          <button
            type="button"
            onClick={loadNext}
            disabled={state.status === 'loading'}
            className="border border-ink bg-paper px-12 py-3.5 text-xs uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-paper disabled:cursor-wait disabled:opacity-50"
          >
            {state.status === 'loading' ? 'Loading…' : 'Load more artworks'}
          </button>
        ) : (
          <p className="eyebrow text-[10px] text-stone">End of results</p>
        )}
      </div>
    </>
  );
}
