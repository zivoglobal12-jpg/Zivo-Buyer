import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { Search } from 'lucide-react';
import { getCatalogArtworks } from '@/lib/catalog';
import { catalogHref, parseCatalogQuery, type SearchParamsRecord } from '@/lib/catalog-query';

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search Kalivo artworks by title, artist, category, medium or description.',
};

interface SearchPageProps {
  searchParams: Promise<SearchParamsRecord>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const raw = await searchParams;
  const query = parseCatalogQuery({ ...raw, limit: raw.limit ?? '24' });
  const { items, pagination } = await getCatalogArtworks(query);

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />

      <main className="flex-1 pt-10">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <header className="border-b border-line pb-8">
            <p className="eyebrow text-brass">Search</p>
            <h1 className="mt-4 font-serif text-[34px] leading-[1.08] tracking-[-0.015em] text-ink sm:text-[46px]">
              Find a work by title, artist or medium
            </h1>

            <form action="/search" method="get" className="relative mt-8 max-w-2xl">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                aria-hidden
              />
              <input
                name="q"
                type="search"
                key={query.q}
                defaultValue={query.q}
                placeholder="Oil, landscape, a surname…"
                aria-label="Search artworks"
                className="w-full border border-line-strong bg-paper py-3.5 pl-11 pr-28 font-serif text-lg text-ink outline-none transition-colors placeholder:text-stone focus:border-brass"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-ink px-5 py-2 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark"
              >
                Search
              </button>
            </form>
          </header>

          <p className="border-b border-line py-5 text-xs uppercase tracking-[0.18em] text-stone">
            {query.q ? (
              <>
                {pagination.total} {pagination.total === 1 ? 'result' : 'results'} for “{query.q}”
              </>
            ) : (
              <>
                {pagination.total} {pagination.total === 1 ? 'work' : 'works'} in the collection
              </>
            )}
          </p>

          <section className="py-12">
            {items.length === 0 ? (
              <div className="mx-auto max-w-xl border border-line bg-parchment px-8 py-14 text-center">
                <h2 className="font-serif text-[24px] text-ink">Nothing matched that search</h2>
                <p className="mt-3 text-sm leading-relaxed text-graphite">
                  Try a shorter phrase, an artist&rsquo;s surname, or a medium such as &ldquo;oil&rdquo;. Filters let you
                  narrow by category, year and price instead.
                </p>
                <Link
                  href="/discover"
                  className="mt-7 inline-block bg-ink px-7 py-3 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark"
                >
                  Browse the collection
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((artwork) => (
                  <ProductCard key={artwork._id} artwork={artwork} />
                ))}
              </div>
            )}

            {items.length > 0 && (
              <p className="mt-12 text-center">
                <Link
                  href={catalogHref(query, {})}
                  className="rule-link text-xs uppercase tracking-[0.18em] text-graphite transition-colors hover:text-ink"
                >
                  Refine with category, medium and price filters
                </Link>
              </p>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
