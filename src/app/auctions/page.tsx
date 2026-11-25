import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { getCatalogArtworks } from '@/lib/catalog';
import { DEFAULT_QUERY } from '@/lib/catalog-query';

export const metadata: Metadata = {
  title: 'Private Sales',
  description: 'The highest-value originals currently available in the HandiMade collection.',
};

export default async function AuctionsPage() {
  // There is no bidding system in this marketplace, so this page presents the
  // real top-priced works rather than an auction that cannot run.
  const { items } = await getCatalogArtworks({ ...DEFAULT_QUERY, sort: 'price_desc', limit: 9 });

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />

      <main className="flex-1 pt-10">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <header className="border-b border-line pb-8">
            <p className="eyebrow text-brass">Signature collection</p>
            <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <h1 className="max-w-2xl font-serif text-[34px] leading-[1.08] tracking-[-0.015em] text-ink sm:text-[46px]">
                Private sales
              </h1>
              <p className="text-sm text-stone sm:pb-2">{items.length} reserved for advisory</p>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-graphite">
              The most significant originals on sale today. Each is one of a kind, and every purchase is handled by our
              advisory team from reservation to installation.
            </p>
          </header>

          <section className="py-12">
            {items.length === 0 ? (
              <div className="mx-auto max-w-xl border border-line bg-parchment px-8 py-14 text-center">
                <h2 className="font-serif text-[24px] text-ink">Nothing is on public sale right now</h2>
                <p className="mt-3 text-sm leading-relaxed text-graphite">
                  The represented artists are already published — their works arrive here as they are catalogued.
                </p>
                <Link
                  href="/artists"
                  className="mt-7 inline-block bg-ink px-7 py-3 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark"
                >
                  See the artists
                </Link>
              </div>
            ) : (
              <div className="columns-2 gap-x-3 sm:gap-x-6 lg:columns-3 [&>*]:mb-7 sm:[&>*]:mb-10 [&>*]:break-inside-avoid">
                {items.map((artwork) => (
                  <ProductCard key={artwork._id} artwork={artwork} />
                ))}
              </div>
            )}

            <p className="mt-14 text-center">
              <Link href="/advisory" className="rule-link text-xs uppercase tracking-[0.18em] text-ink">
                Speak to an advisor
              </Link>
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
