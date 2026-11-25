import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ArtworkImage } from '@/components/ArtworkImage';
import { isUsableImage } from '@/lib/media';
import { getArtists } from '@/lib/catalog';
import { formatPrice, titleCase } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Featured Artists',
  description: 'Every artist currently represented in the HandiMade collection, with the works on sale today.',
};

export default async function ArtistsPage() {
  const artists = await getArtists();

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />

      <main className="flex-1 pt-10">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <header className="border-b border-line pb-8">
            <p className="eyebrow text-brass">Represented artists</p>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <h1 className="max-w-2xl font-serif text-[34px] leading-[1.08] tracking-[-0.015em] text-ink sm:text-[46px]">
                The hands behind the work
              </h1>
              <p className="text-sm text-stone sm:pb-2">
                {artists.length === 0
                  ? 'No artists have published work yet'
                  : `${artists.length} ${artists.length === 1 ? 'artist' : 'artists'} with work on sale`}
              </p>
            </div>
            {artists.length > 0 && (
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-graphite">
                Select an artist to see everything they have on the wall right now.
              </p>
            )}
          </header>

          <div className="divide-y divide-line py-4">
            {artists.map((artist) => {
              const href = `/discover?artist=${encodeURIComponent(artist.artistName)}`;
              const categories = artist.categories.filter(Boolean);
              return (
                <article key={artist._id} className="grid gap-8 py-10 md:grid-cols-[minmax(0,320px)_1fr] md:items-start">
                  <Link
                    href={href}
                    aria-label={`${artist.artistName} collection`}
                    className="group block aspect-[4/3] w-full overflow-hidden border border-line bg-parchment transition-colors hover:border-ink"
                  >
                    {isUsableImage(artist.featuredImage) ? (
                      <ArtworkImage
                        src={artist.featuredImage}
                        alt={artist.artistName}
                        sizes="(max-width: 768px) 100vw, 320px"
                        className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center px-6 text-center font-serif text-[22px] text-stone">
                        {artist.artistName}
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-col items-start">
                    <p className="eyebrow text-brass">
                      {artist.artworkCount} {artist.artworkCount === 1 ? 'work' : 'works'} on sale
                    </p>
                    <h2 className="mt-3 font-serif text-[30px] leading-tight tracking-[-0.01em] text-ink sm:text-[34px]">
                      <Link href={href} className="transition-colors hover:text-brass-dark">
                        {artist.artistName}
                      </Link>
                    </h2>
                    {categories.length > 0 && (
                      <p className="mt-3 text-sm leading-relaxed text-graphite">
                        {categories.slice(0, 4).map(titleCase).join(' · ')}
                      </p>
                    )}
                    <p className="mt-2 text-sm text-stone">Pieces from {formatPrice(artist.lowestPrice)}.</p>
                    <Link href={href} className="rule-link mt-6 text-xs uppercase tracking-[0.18em] text-ink">
                      View collection
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {artists.length === 0 && (
            <div className="mx-auto my-12 max-w-xl border border-line bg-parchment px-8 py-14 text-center">
              <h2 className="font-serif text-[24px] text-ink">The roster is still being built</h2>
              <p className="mt-3 text-sm leading-relaxed text-graphite">
                Artists appear here as soon as their first original is published to the catalog.
              </p>
              <Link
                href="/discover"
                className="mt-7 inline-block bg-ink px-7 py-3 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark"
              >
                Browse the collection
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
