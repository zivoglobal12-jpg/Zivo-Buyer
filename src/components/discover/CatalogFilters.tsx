'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { catalogHref, type CatalogQuery } from '@/lib/catalog-query';
import { facetLabel } from '@/lib/format';
import type { Facets, Pagination } from '@/lib/types';

const LABEL_CLASS = 'eyebrow text-[10px] text-stone';
const CONTROL_CLASS =
  'w-full appearance-none border border-line-strong bg-paper py-2.5 pl-3 pr-8 text-sm text-ink outline-none transition-colors hover:border-ink focus:border-brass';
const INPUT_CLASS =
  'w-full border border-line-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-stone hover:border-ink focus:border-brass';

const SORTS: Array<{ value: CatalogQuery['sort']; label: string }> = [
  { value: 'recent', label: 'Recently added' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'artist', label: 'Artist A–Z' },
];

function Select({
  label,
  value,
  onChange,
  children,
  className = '',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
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
 * shareable and the results are still rendered by the server. Desktop shows
 * one toolbar; phones get a search bar, a Filters sheet and a sort menu.
 */
export function CatalogFilters({ query, facets, pagination }: CatalogFiltersProps) {
  const router = useRouter();
  const go = (overrides: Partial<CatalogQuery>) => router.push(catalogHref(query, overrides), { scroll: false });
  const [sheet, setSheet] = useState(false);
  const activeCount = [query.category, query.medium, query.year, query.minPrice, query.maxPrice].filter(Boolean).length;

  useEffect(() => {
    if (!sheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sheet]);

  const searchForm = (
    <form
      key={query.q}
      onSubmit={(event) => {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get('q');
        go({ q: typeof value === 'string' ? value.trim() : '' });
      }}
      className="flex w-full"
      role="search"
    >
      <span className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
        <input name="q" type="search" defaultValue={query.q} placeholder="Search title, artist or medium" aria-label="Search artworks" className={`${INPUT_CLASS} pl-9`} />
      </span>
      <button type="submit" className="shrink-0 bg-ink px-5 text-xs uppercase tracking-[0.16em] text-paper transition-colors hover:bg-brass-dark">
        Search
      </button>
    </form>
  );

  const facetControls = (inSheet: boolean) => (
    <>
      <Select label="Category" value={query.category} onChange={(value) => go({ category: value })} className={inSheet ? '' : 'w-[170px]'}>
        <option value="">All categories</option>
        {facets.categories.map((facet) => (
          <option key={facet.value} value={facet.value}>
            {facetLabel(facet.value)} ({facet.count})
          </option>
        ))}
      </Select>
      <Select label="Medium" value={query.medium} onChange={(value) => go({ medium: value })} className={inSheet ? '' : 'w-[190px]'}>
        <option value="">All mediums</option>
        {facets.mediums.map((facet) => (
          <option key={facet.value} value={facet.value}>
            {facetLabel(facet.value)} ({facet.count})
          </option>
        ))}
      </Select>
      <Select label="Year" value={query.year} onChange={(value) => go({ year: value })} className={inSheet ? '' : 'w-[130px]'}>
        <option value="">Any year</option>
        {facets.years.map((facet) => (
          <option key={facet.value} value={facet.value}>
            {facet.value} ({facet.count})
          </option>
        ))}
      </Select>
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
        className="flex flex-col gap-1.5"
      >
        <span className={LABEL_CLASS}>Price (USD)</span>
        <span className="flex items-center gap-2">
          <input name="minPrice" type="number" min={0} step={50} inputMode="numeric" placeholder="Min" defaultValue={query.minPrice} className={`${INPUT_CLASS} ${inSheet ? 'min-w-0 flex-1' : ''}`} style={inSheet ? undefined : { width: 104 }} />
          <span className="text-stone">–</span>
          <input name="maxPrice" type="number" min={0} step={50} inputMode="numeric" placeholder="Max" defaultValue={query.maxPrice} className={`${INPUT_CLASS} ${inSheet ? 'min-w-0 flex-1' : ''}`} style={inSheet ? undefined : { width: 104 }} />
          <button type="submit" className="shrink-0 border border-line-strong px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-graphite transition-colors hover:border-ink hover:text-ink">
            Go
          </button>
        </span>
      </form>
    </>
  );

  const sortSelect = (
    <Select label="Sort by" value={query.sort} onChange={(value) => go({ sort: value as CatalogQuery['sort'] })} className="min-w-[180px]">
      {SORTS.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </Select>
  );

  const clearAll = () => go({ category: '', medium: '', year: '', minPrice: '', maxPrice: '', q: '' });

  return (
    <div className="border-b border-line pb-6">
      {/* ── Desktop toolbar ── */}
      <div className="hidden lg:block">
        <div className="flex items-end justify-between gap-6">
          <div className="max-w-md flex-1">{searchForm}</div>
          <div className="flex items-end gap-4">
            <p className="pb-3 text-xs text-stone">
              {pagination.total.toLocaleString()} {pagination.total === 1 ? 'work' : 'works'}
            </p>
            {sortSelect}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-end gap-4">
          {facetControls(false)}
          {activeCount > 0 && (
            <button type="button" onClick={clearAll} className="rule-link mb-3 text-xs uppercase tracking-[0.14em] text-stone hover:text-ink">
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* ── Phones and tablets ── */}
      <div className="space-y-3 lg:hidden">
        {searchForm}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSheet(true)}
            className="flex flex-1 items-center justify-center gap-2 border border-line-strong py-2.5 text-xs uppercase tracking-[0.14em] text-ink"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
            Filters{activeCount ? ` (${activeCount})` : ''}
          </button>
          <span className="relative flex-1">
            <select
              value={query.sort}
              onChange={(event) => go({ sort: event.target.value as CatalogQuery['sort'] })}
              aria-label="Sort by"
              className="w-full appearance-none border border-line-strong bg-paper py-2.5 pl-3 pr-8 text-xs uppercase tracking-[0.1em] text-ink outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone" />
          </span>
        </div>
        <p className="text-xs text-stone">
          {pagination.total.toLocaleString()} {pagination.total === 1 ? 'work' : 'works'}
        </p>
      </div>

      {sheet && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button type="button" className="absolute inset-0 bg-noir/40" aria-label="Close filters" onClick={() => setSheet(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] animate-rise flex-col bg-paper shadow-lift">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <p className="font-serif text-xl text-ink">Filters</p>
              <button type="button" onClick={() => setSheet(false)} className="flex h-9 w-9 items-center justify-center" aria-label="Close">
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5">{facetControls(true)}</div>
            <div className="grid grid-cols-2 gap-2 border-t border-line px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4">
              <button type="button" onClick={clearAll} className="border border-line-strong py-3 text-xs uppercase tracking-[0.14em] text-graphite">
                Clear all
              </button>
              <button type="button" onClick={() => setSheet(false)} className="bg-ink py-3 text-xs uppercase tracking-[0.14em] text-paper">
                Show {pagination.total.toLocaleString()} {pagination.total === 1 ? 'work' : 'works'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
