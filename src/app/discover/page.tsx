import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { CatalogFilters } from '@/components/discover/CatalogFilters';
import { LoadMoreArtworks } from '@/components/discover/LoadMoreArtworks';
import { getCatalogArtworks, getFacets } from '@/lib/catalog';
import {
  activeChips,
  catalogHref,
  hasActiveFilters,
  parseCatalogQuery,
  type SearchParamsRecord,
} from '@/lib/catalog-query';

export const metadata: Metadata = {
  title: 'The Collection',
  description: 'Filter and sort the full Kalivo collection by category, medium, year and price.',
};

interface DiscoverPageProps {
  searchParams: Promise<SearchParamsRecord>;
}

export default async function DiscoverPage({ searchParams }: DiscoverPageProps) {
  const query = parseCatalogQuery(await searchParams);
  const [{ items, pagination }, facets] = await Promise.all([getCatalogArtworks(query), getFacets()]);

  const chips = activeChips(query);

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />

      <main className="flex-1 pt-10">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <header className="border-b border-line pb-8">
            <p className="eyebrow text-brass">The collection</p>
            <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <h1 className="max-w-2xl font-serif text-[34px] leading-[1.08] tracking-[-0.015em] text-ink sm:text-[46px]">
                {query.artist ? `Works by ${query.artist}` : 'Every original on the wall'}
              </h1>
              <p className="text-sm text-stone sm:pb-2">
                {pagination.total} {pagination.total === 1 ? 'work' : 'works'} listed
              </p>
            </div>
            {query.artist && (
              <p className="mt-4 text-sm text-graphite">
                <Link href="/artists" className="rule-link text-ink">
                  All artists
                </Link>
              </p>
            )}
          </header>

          <div className="pt-8">
            <CatalogFilters query={query} facets={facets} pagination={pagination} />
          </div>

          {hasActiveFilters(query) && (
            <div className="flex flex-wrap items-center gap-2 pt-6">
              <span className="eyebrow text-[10px] text-stone">Clear</span>
              {chips.map((chip) => (
                <Link
                  key={chip.key}
                  href={catalogHref(query, { [chip.key]: '' } as Partial<typeof query>)}
                  className="group inline-flex items-center gap-2 border border-line-strong bg-parchment px-3 py-1.5 text-xs text-ink transition-colors hover:border-ink"
                >
                  <span className="eyebrow text-[9px] text-stone group-hover:text-graphite">{chip.label}</span>
                  <span className="font-medium">{chip.value}</span>
                  <span aria-hidden className="text-stone group-hover:text-ink">
                    ×
                  </span>
                  <span className="sr-only">Remove {chip.label} filter</span>
                </Link>
              ))}
              <Link
                href="/discover"
                className="rule-link ml-2 text-xs text-graphite transition-colors hover:text-ink"
              >
                Reset all
              </Link>
            </div>
          )}
        </div>

        <section className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-12 sm:px-6 lg:px-8">
          {items.length === 0 ? (
            <div className="mx-auto max-w-xl border border-line bg-parchment px-8 py-14 text-center">
              <h2 className="font-serif text-[24px] text-ink">Nothing matches those filters</h2>
              <p className="mt-3 text-sm leading-relaxed text-graphite">
                Widen the price range, pick another category, or reset to see the full collection.
              </p>
              <Link
                href="/discover"
                className="mt-7 inline-block bg-ink px-7 py-3 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark"
              >
                Reset filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((artwork) => (
                <ProductCard key={artwork._id} artwork={artwork} />
              ))}
            </div>
          )}

          <LoadMoreArtworks key={JSON.stringify(query)} query={query} pagination={pagination} />
        </section>
      </main>

      <Footer />
    </div>
  );
}
