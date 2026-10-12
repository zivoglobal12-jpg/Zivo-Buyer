'use client';

import { useRouter } from 'next/navigation';
import { ChevronDown, Search } from 'lucide-react';
import { catalogHref, type CatalogQuery } from '@/lib/catalog-query';
import { facetLabel } from '@/lib/format';
import type { Facets, Pagination } from '@/lib/types';

const LABEL_CLASS = 'eyebrow text-[10px] text-stone';
const CONTROL_CLASS =
  'w-full appearance-none border border-line-strong bg-paper py-2 pl-3 pr-8 text-sm text-ink outline-none transition-colors hover:border-ink focus:border-brass';
const INPUT_CLASS =
  'w-full border border-line-strong bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-stone hover:border-ink focus:border-brass';

function Choice({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-w-[140px] flex-col gap-1.5">
      <span className={LABEL_CLASS}>{label}</span>
      <span className="relative block">
        <select value={value} onChange={(event) => onChange(event.target.value)} className={CONTROL_CLASS}>
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone" />
      </span>
    </label>
  );
}

interface CatalogFiltersProps {
  query: CatalogQuery;
  facets: Facets;
  pagination: Pagination;
}

/**
 * Every control writes to the URL, so filtering, sorting and paging stay
 * shareable and the results are still rendered by the server.
 */
export function CatalogFilters({ query, facets, pagination }: CatalogFiltersProps) {
  const router = useRouter();
  const go = (overrides: Partial<CatalogQuery>) => router.push(catalogHref(query, overrides));

  return (
    <div className="flex flex-col gap-6 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex flex-wrap items-end gap-3">
        {/* Keying on the committed query resets the box when a chip clears it. */}
        <form
          key={query.q}
          onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget).get('q');
            go({ q: typeof value === 'string' ? value.trim() : '' });
          }}
          className="flex min-w-[220px] flex-1 sm:flex-none"
        >
          <span className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
            <input
              name="q"
              type="search"
              defaultValue={query.q}
              placeholder="Title, artist, medium"
              aria-label="Search artworks"
              className={`${INPUT_CLASS} pl-9`}
            />
          </span>
          <button
            type="submit"
            className="ml-2 shrink-0 bg-ink px-5 py-2 text-xs uppercase tracking-[0.16em] text-paper transition-colors hover:bg-brass-dark"
          >
            Go
          </button>
        </form>

        <Choice label="Category" value={query.category} onChange={(value) => go({ category: value })}>
          <option value="">All categories</option>
          {facets.categories.map((facet) => (
            <option key={facet.value} value={facet.value}>
              {facetLabel(facet.value)} ({facet.count})
            </option>
          ))}
        </Choice>

        <Choice label="Medium" value={query.medium} onChange={(value) => go({ medium: value })}>
          <option value="">All mediums</option>
          {facets.mediums.map((facet) => (
            <option key={facet.value} value={facet.value}>
              {facetLabel(facet.value)} ({facet.count})
            </option>
          ))}
        </Choice>

        <Choice label="Year" value={query.year} onChange={(value) => go({ year: value })}>
          <option value="">All years</option>
          {facets.years.map((facet) => (
            <option key={facet.value} value={facet.value}>
              {facet.value} ({facet.count})
            </option>
          ))}
        </Choice>

        <form
          key={`${query.minPrice}-${query.maxPrice}`}
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const read = (name: string) => {
              const value = data.get(name);
              return typeof value === 'string' ? value.trim() : '';
            };
            go({ minPrice: read('minPrice'), maxPrice: read('maxPrice') });
          }}
          className="flex items-end gap-2"
        >
          <label className="flex flex-col gap-1.5">
            <span className={LABEL_CLASS}>Min $</span>
            <input
              name="minPrice"
              type="number"
              min={0}
              step={50}
              defaultValue={query.minPrice}
              className={`${INPUT_CLASS} w-24`}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={LABEL_CLASS}>Max $</span>
            <input
              name="maxPrice"
              type="number"
              min={0}
              step={50}
              defaultValue={query.maxPrice}
              className={`${INPUT_CLASS} w-24`}
            />
          </label>
          <button
            type="submit"
            className="border border-line-strong px-4 py-2 text-xs uppercase tracking-[0.16em] text-graphite transition-colors hover:border-ink hover:text-ink"
          >
            Apply
          </button>
        </form>
      </div>

      <div className="flex items-end gap-4">
        <p className="whitespace-nowrap pb-2 text-xs text-stone">
          {pagination.total.toLocaleString()} {pagination.total === 1 ? 'work' : 'works'}
        </p>
        <Choice
          label="Sort by"
          value={query.sort}
          onChange={(value) => go({ sort: value as CatalogQuery['sort'] })}
        >
          <option value="recent">Recently added</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="artist">Artist A–Z</option>
        </Choice>
      </div>
    </div>
  );
}
