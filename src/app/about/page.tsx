import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ArtworkRail } from '@/components/ArtworkRail';
import { SitePageView } from '@/components/SitePageView';
import { findSitePage } from '@/lib/site';
import { DEFAULT_QUERY } from '@/lib/catalog-query';
import { getArtists, getCatalogArtworks } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'About HandiMade',
  description: 'How HandiMade reviews, prices and ships original artwork from independent artists.',
};

export default async function AboutPage() {
  const page = await findSitePage('about');
  if (!page) notFound();

  // The proof of the pitch is the catalog itself, so the page shows real work
  // rather than stock photography of someone else's gallery.
  const [recent, artists] = await Promise.all([
    getCatalogArtworks({ ...DEFAULT_QUERY, limit: 10 }),
    getArtists(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />

      <main className="flex-1 pt-6">
        <SitePageView page={page} />

        <section className="border-t border-line bg-parchment px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1400px]">
            <ArtworkRail
              eyebrow="What is listed today"
              title={`${recent.pagination.total} originals on the walls`}
              description={`${artists.length} artists are published right now. Each piece below is a single original, priced by the artist who made it.`}
              artworks={recent.items}
              href="/discover"
              hrefLabel="Browse everything"
              emptyMessage="No artwork is published yet. Listings appear here as soon as a review passes."
            />
          </div>
        </section>

        <section className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-3 lg:px-8">
          {[
            {
              label: 'Buying',
              body: 'Add to cart, pay, and the work is reserved for you. The order carries a certificate number and an invoice you can hand to an insurer.',
              href: '/faq',
              link: 'Read the buyer FAQ',
            },
            {
              label: 'Asking',
              body: 'Not sure about a price, a condition report, or how it arrives? Offer on the artwork page or write to a curator — both reach a person.',
              href: '/contact',
              link: 'Send a note',
            },
            {
              label: 'Selling',
              body: 'Artists apply with their work; nothing goes live until a review passes. The handbook spells out what a listing needs.',
              href: '/sell-with-us',
              link: 'Read the handbook',
            },
          ].map((card) => (
            <div key={card.label} className="border-t border-line-strong pt-6">
              <p className="eyebrow text-brass">{card.label}</p>
              <p className="mt-4 text-sm leading-relaxed text-graphite">{card.body}</p>
              <Link href={card.href} className="rule-link mt-5 inline-block text-sm text-ink">
                {card.link}
              </Link>
            </div>
          ))}
        </section>
      </main>

      <Footer />
    </div>
  );
}
