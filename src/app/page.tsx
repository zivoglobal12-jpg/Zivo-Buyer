import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { ArtworkRail } from '@/components/ArtworkRail';
import { CategorySlider } from '@/components/CategorySlider';
import { HeroSlider } from '@/components/HeroSlider';
import { PromoCards } from '@/components/PromoCards';
import { ArtAdvisor } from '@/components/ArtAdvisor';
import { ArtistTile } from '@/components/ArtistTile';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { ArtworkImage } from '@/components/ArtworkImage';
import { getArtists, getCatalogArtworks, getCategoryTiles, getPromotions } from '@/lib/catalog';
import { DEFAULT_QUERY, PRICE_BANDS, catalogHref, daysAgo } from '@/lib/catalog-query';
import { formatPrice } from '@/lib/format';
import type { Artwork } from '@/lib/types';

const ASSURANCES = [
  {
    title: 'Certificate of authenticity',
    body: 'Every original ships with its certificate number and the artist’s statement.',
  },
  {
    title: '14-day returns',
    body: 'Changed your mind? Start a return within fourteen days of delivery.',
  },
  {
    title: 'Delivery included',
    body: 'Shipping is carried by us on every order, packed for fine art.',
  },
  {
    title: 'Secure checkout',
    body: 'Cards, UPI and net banking through Razorpay, with encrypted transactions.',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Find the work',
    body: 'Filter the collection by category, medium, artist or budget. Every listing you see is on sale right now.',
    href: '/discover',
    hrefLabel: 'Browse the collection',
  },
  {
    number: '02',
    title: 'Buy outright, or offer',
    body: 'Add to cart for instant checkout, or open an offer on a piece and negotiate with our curators.',
    href: '/artists',
    hrefLabel: 'Meet the artists',
  },
  {
    number: '03',
    title: 'Delivered and certified',
    body: 'We pack, certify and dispatch, then track the piece to your door and stay available for returns.',
    href: '/profile/orders',
    hrefLabel: 'Track an order',
  },
];

/** A statement piece rendered as an editorial panel rather than a shop tile. */
function StatementPanel({ artwork, className = '' }: { artwork: Artwork; className?: string }) {
  return (
    <Link
      href={`/product/${artwork._id}`}
      className={`group relative block overflow-hidden border border-paper/15 bg-noir ${className}`}
    >
      <ArtworkImage
        src={artwork.imageUrl}
        alt={`${artwork.title} by ${artwork.artistName}`}
        sizes="(max-width: 1024px) 100vw, 45vw"
        className="object-cover opacity-90 transition-all duration-[1100ms] ease-out group-hover:scale-[1.04] group-hover:opacity-100"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-noir/85 via-noir/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <p className="eyebrow mb-2 text-[10px] text-brass-light">{artwork.category}</p>
        <h3 className="font-serif text-[22px] leading-tight text-paper sm:text-[26px]">{artwork.title}</h3>
        <p className="mt-1.5 text-sm text-paper/65">{artwork.artistName}</p>
        <p className="mt-3 text-[13px] font-semibold tracking-wide text-paper">{formatPrice(artwork.price)}</p>
      </div>
    </Link>
  );
}

export default async function Home() {
  const since = daysAgo(7);

  // One round trip per distinct slice; each section asks for different work, so
  // the home page is never the same four cards repeated three times.
  const [promotions, categories, curated, newThisWeek, statement, artists] = await Promise.all([
    getPromotions(),
    getCategoryTiles(),
    getCatalogArtworks({ ...DEFAULT_QUERY, limit: 12 }),
    getCatalogArtworks({ ...DEFAULT_QUERY, limit: 8, since }),
    getCatalogArtworks({ ...DEFAULT_QUERY, limit: 3, sort: 'price_desc' }),
    getArtists(),
  ]);

  const featured = newThisWeek.items[0] ?? curated.items[0] ?? statement.items[0] ?? null;
  const [hero, ...rest] = statement.items;
  const gridWorks = curated.items.filter((artwork) => artwork._id !== hero?._id).slice(0, 8);

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink selection:bg-ink selection:text-paper">
      <Navbar />

      <main className="flex-1">
        {/* Laptops keep the full-width hero; phones and tablets get the swipeable offer cards. */}
        <div className="hidden lg:block">
          <HeroSlider promotions={promotions} featured={featured} />
        </div>
        <div className="lg:hidden">
          <PromoCards promotions={promotions} />
        </div>

        {/* Assurance bar — claims the backend actually enforces. */}
        <section aria-label="How we sell" className="border-b border-line bg-paper">
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-8 gap-y-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            {ASSURANCES.map((item) => (
              <div key={item.title} className="border-l border-line pl-4">
                <h2 className="font-serif text-[15px] leading-snug text-ink">{item.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-stone">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="The collection"
              title="Originals chosen by our curators"
              description={`${curated.pagination.total} ${curated.pagination.total === 1 ? 'work is' : 'works are'
                } on sale now. Each piece is reviewed before it hangs here.`}
              action={{ href: '/discover', label: 'Browse all' }}
            />
          </Reveal>

          {gridWorks.length === 0 ? (
            <p className="mt-10 border border-dashed border-line-strong py-16 text-center text-sm text-stone">
              The collection is being prepared.{' '}
              <Link href="/artists" className="text-ink underline underline-offset-4">
                Meet the artists
              </Link>{' '}
              in the meantime.
            </p>
          ) : (
            <div className="mt-8 sm:mt-10 columns-2 gap-x-3 sm:gap-x-6 lg:columns-4 [&>*]:mb-7 sm:[&>*]:mb-10 [&>*]:break-inside-avoid">
              {gridWorks.map((artwork) => (
                <ProductCard key={artwork._id} artwork={artwork} />
              ))}
            </div>
          )}
        </section>

        <CategorySlider categories={categories} />

        <ArtAdvisor artwork={rest[0] ?? hero ?? featured} />

        {hero && (
          <section className="bg-noir">
            <div className="mx-auto w-full max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
              <Reveal>
                <SectionHeading
                  tone="paper"
                  eyebrow="Statement pieces"
                  title="Work that holds the room"
                  description="The highest-valued originals currently on sale, chosen for scale, medium and the artist’s record."
                  action={{ href: '/discover?sort=price_desc', label: 'See all' }}
                />
              </Reveal>

              <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
                <StatementPanel artwork={hero} className="h-[420px] sm:h-[540px] lg:h-auto lg:min-h-[620px]" />
                <div className="flex flex-col gap-5">
                  {rest.map((artwork) => (
                    <StatementPanel key={artwork._id} artwork={artwork} className="h-[280px] sm:h-[300px]" />
                  ))}
                  <div className="border border-paper/15 p-6">
                    <p className="eyebrow text-[10px] text-brass-light">Shop by budget</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {PRICE_BANDS.map((band) => (
                        <Link
                          key={band.label}
                          href={catalogHref(DEFAULT_QUERY, { minPrice: band.minPrice, maxPrice: band.maxPrice })}
                          className="border border-paper/25 px-3 py-1.5 text-[11px] text-paper/75 transition-colors hover:border-brass-light hover:text-paper"
                        >
                          {band.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="border-y border-line bg-parchment">
          <div className="mx-auto w-full max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <Reveal>
              <SectionHeading
                eyebrow="How it works"
                title="Collecting, without the guesswork"
                action={{ href: '/about', label: 'About Kalivo Art' }}
              />
            </Reveal>
            <ol className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-0">
              {STEPS.map((step, index) => (
                <li
                  key={step.number}
                  className={`flex flex-col ${index > 0 ? 'sm:border-l sm:border-line sm:pl-10' : ''}`}
                >
                  <span className="font-serif text-[40px] leading-none text-linen">{step.number}</span>
                  <h3 className="mt-5 font-serif text-[20px] text-ink">{step.title}</h3>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-graphite">{step.body}</p>
                  <Link
                    href={step.href}
                    className="eyebrow rule-link mt-6 whitespace-nowrap text-[10px] text-brass-dark hover:text-ink"
                  >
                    {step.hrefLabel}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="Represented"
              title="The artists behind the work"
              description="Every listing on Kalivo comes from an artist we review and stand behind."
              action={{ href: '/artists', label: 'All artists' }}
            />
          </Reveal>

          {artists.length === 0 ? (
            <p className="mt-10 border border-dashed border-line-strong py-16 text-center text-sm text-stone">
              No artists have published work yet.
            </p>
          ) : (
            <div className="mt-8 sm:mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
              {artists.slice(0, 4).map((artist) => (
                <ArtistTile key={artist._id} artist={artist} />
              ))}
            </div>
          )}
        </section>

        <ArtworkRail
          eyebrow="Just in"
          title="New this week"
          artworks={newThisWeek.items}
          href="/discover?sort=recent"
          hrefLabel="See everything new"
          emptyMessage="Nothing has been published in the last seven days."
        />

        {/* The collector list lives in the footer, so the home page closes on the
            collection itself rather than a second email field. */}
        <section className="border-t border-line bg-noir">
          <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-9 px-4 py-16 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:py-20">
            <div className="max-w-xl">
              <p className="eyebrow mb-3 text-brass-light">Next step</p>
              <h2 className="font-serif text-[26px] leading-tight tracking-[-0.01em] text-paper sm:text-[34px]">
                The right piece is already hanging here.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-paper/60">
                Create an account to save work, open an offer on a piece you love, and follow an order from checkout
                to your wall.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <Link
                href="/discover"
                className="eyebrow group inline-flex items-center gap-2 bg-paper px-7 py-3.5 text-[11px] text-ink transition-colors hover:bg-brass-light"
              >
                Browse the collection
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/signup" className="eyebrow rule-link text-[11px] text-paper/70 hover:text-paper">
                Create an account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
