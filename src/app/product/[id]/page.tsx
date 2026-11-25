import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BadgeCheck, ChevronDown, Lock, MapPin, RotateCcw, Truck } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ArtworkRail } from '@/components/ArtworkRail';
import { MediaGallery } from '@/components/MediaGallery';
import { PurchasePanel } from '@/components/product/PurchasePanel';
import { SaveShareButtons } from '@/components/product/SaveShareButtons';
import { findArtwork, getRelatedArtworks } from '@/lib/catalog';
import { formatPrice, titleCase } from '@/lib/format';
import { RecentlyViewed } from '@/components/RecentlyViewed';
import { getAppUrl } from '@/lib/config';

const TRUST = [
  { icon: BadgeCheck, title: 'Certified original', text: 'Certificate of authenticity included' },
  { icon: Truck, title: 'Insured delivery', text: 'Packed for fine art, tracked to your door' },
  { icon: RotateCcw, title: '14-day returns', text: 'Changed your mind? Send it back' },
  { icon: Lock, title: 'Secure payment', text: 'Cards, UPI & net banking via Razorpay' },
];

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

function specRows(artwork: Awaited<ReturnType<typeof findArtwork>>): Array<{ label: string; value?: string }> {
  if (!artwork) return [];
  const rows = [
    { label: 'Medium', value: artwork.medium },
    { label: 'Dimensions', value: artwork.dimensions },
    { label: 'Created year', value: artwork.year ? String(artwork.year) : '' },
    { label: 'Condition', value: artwork.condition },
    { label: 'Certificate no.', value: artwork.certificateNumber },
    { label: 'Category', value: artwork.category },
  ];
  return rows.filter((row) => Boolean(row.value));
}

function Detail({ title, defaultOpen = false, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  return (
    <details className="group py-5" open={defaultOpen || undefined}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xs uppercase tracking-[0.18em] text-ink marker:content-none">
        <span>{title}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-stone transition-transform duration-200 group-open:rotate-180 group-open:text-brass" />
      </summary>
      <div className="mt-4 text-sm leading-relaxed text-graphite">{children}</div>
    </details>
  );
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  // A missing artwork should still render a sensible 404 title rather than
  // propagate an error out of metadata generation.
  const artwork = await findArtwork(id).catch(() => null);
  if (!artwork) return { title: 'Artwork not found' };

  const description =
    artwork.description?.trim() ||
    `${artwork.category} artwork by ${artwork.artistName}, priced at ${formatPrice(artwork.price)}.`;

  return {
    title: `${artwork.title} by ${artwork.artistName}`,
    description: description.slice(0, 200),
    openGraph: {
      title: `${artwork.title} — HandiMade`,
      description: description.slice(0, 200),
      type: 'website',
      images: artwork.imageUrl ? [{ url: artwork.imageUrl, alt: artwork.title }] : undefined,
    },
  };
}

export default async function ProductDetails({ params }: ProductPageProps) {
  const { id } = await params;
  const artwork = await findArtwork(id);
  if (!artwork) notFound();

  const related = await getRelatedArtworks(artwork);
  const base = getAppUrl().replace(/\/$/, '');
  const available = artwork.status === 'active' && artwork.isAvailable !== false;
  // Product details for search engines (rich results with price and stock).
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: artwork.title,
    description: (artwork.description || `${artwork.category} artwork by ${artwork.artistName}`).slice(0, 500),
    image: [artwork.imageUrl, ...(artwork.additionalImages || [])].filter(Boolean),
    sku: artwork._id,
    category: artwork.category,
    brand: { '@type': 'Brand', name: artwork.artistName },
    offers: {
      '@type': 'Offer',
      url: `${base}/product/${artwork._id}`,
      priceCurrency: 'USD',
      price: Number(artwork.price || 0).toFixed(2),
      availability: available ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };
  const artistHref = `/discover?artist=${encodeURIComponent(artwork.artistName)}`;
  const categoryHref = `/discover?category=${encodeURIComponent(artwork.category)}`;

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Navbar />

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-stone">
          <Link href="/" className="transition-colors hover:text-ink">Home</Link>
          <span aria-hidden>/</span>
          <Link href={categoryHref} className="transition-colors hover:text-ink">{titleCase(artwork.category)}</Link>
          <span aria-hidden>/</span>
          <span className="text-graphite">{artwork.title}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-16">
          <MediaGallery
            title={artwork.title}
            imageUrl={artwork.imageUrl}
            additionalImages={artwork.additionalImages}
            videoUrl={artwork.videoUrl}
            videos={artwork.videos}
          />

          <div className="flex min-w-0 flex-col">
            <div className="border-b border-line pb-5">
              <div className="flex items-start justify-between gap-4">
                <h1 className="font-serif text-[30px] leading-[1.1] tracking-[-0.015em] text-ink sm:text-[38px]">
                  {artwork.title}
                </h1>
                <SaveShareButtons artwork={artwork} />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                <Link href={artistHref} className="rule-link font-medium text-ink">
                  {artwork.artistName}
                </Link>
                <span className="h-1 w-1 rounded-full bg-line-strong" aria-hidden />
                <Link href={categoryHref} className="text-graphite transition-colors hover:text-ink">
                  {titleCase(artwork.category)}
                </Link>
                {artwork.location && (
                  <>
                    <span className="h-1 w-1 rounded-full bg-line-strong" aria-hidden />
                    <span className="flex items-center gap-1 text-stone">
                      <MapPin className="h-3.5 w-3.5" aria-hidden />
                      {artwork.location}
                    </span>
                  </>
                )}
              </div>
            </div>

            <PurchasePanel artwork={artwork} />

            <ul className="mt-6 grid grid-cols-2 gap-px overflow-hidden border border-line bg-line">
              {TRUST.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3 bg-paper p-3.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brass" strokeWidth={1.5} aria-hidden />
                  <span>
                    <span className="block text-[13px] font-medium text-ink">{title}</span>
                    <span className="block text-[11px] leading-snug text-stone">{text}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-2 divide-y divide-line border-b border-line">
              <Detail title="About the artwork" defaultOpen>
                <div className="whitespace-pre-wrap">
                  {artwork.description?.trim() || (
                    <>
                      This piece titled &ldquo;{artwork.title}&rdquo; by {artwork.artistName} is a{' '}
                      {titleCase(artwork.category).toLowerCase()} work{' '}
                      {artwork.year ? `dated ${artwork.year}` : 'from the artist’s catalogue'}.
                    </>
                  )}
                </div>
              </Detail>

              {specRows(artwork).length > 0 && (
                <Detail title="Artwork details" defaultOpen>
                  <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                    {specRows(artwork).map((row) => (
                      <div key={row.label} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
                        <dt className="eyebrow text-[10px] text-stone">{row.label}</dt>
                        <dd className="text-right text-sm text-ink">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </Detail>
              )}

              <Detail title="Shipping & returns">
                <p>
                  Originals travel insured, packed for fine-art handling, with the cost and lead time shown at checkout
                  for your address.
                </p>
                <p className="mt-3">
                  Returns are governed by the policy our curators publish.{' '}
                  <Link href="/returns" className="rule-link text-ink">
                    Read the return policy
                  </Link>
                  .
                </p>
              </Detail>

              <Detail title="Authenticity">
                Every work ships with a certificate of authenticity verified by our curatorial team
                {artwork.certificateNumber ? (
                  <> — certificate number <span className="text-ink">{artwork.certificateNumber}</span></>
                ) : null}
                .
              </Detail>
            </div>

            {artwork.sellerId?.name && (
              <p className="mt-6 text-xs text-stone">
                Listed by {artwork.sellerId.name}
                {(artwork.sellerId.city || artwork.sellerId.state) && (
                  <> — {[artwork.sellerId.city, artwork.sellerId.state].filter(Boolean).join(', ')}</>
                )}
              </p>
            )}

            <p className="mt-8">
              <Link href="/contact" className="rule-link text-xs uppercase tracking-[0.18em] text-graphite transition-colors hover:text-ink">
                Ask a curator about this piece
              </Link>
            </p>
          </div>
        </div>
      </main>

      {related.length > 0 && (
        <ArtworkRail
          title={`More from ${artwork.artistName}`}
          artworks={related}
          href={artistHref}
          hrefLabel="All works"
        />
      )}

      <RecentlyViewed
        current={{ id: artwork._id, title: artwork.title, artistName: artwork.artistName, imageUrl: artwork.imageUrl, price: artwork.price }}
      />

      <Footer />
    </div>
  );
}
