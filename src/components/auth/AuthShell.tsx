import Link from 'next/link';
import { ArtworkImage } from '@/components/ArtworkImage';
import { isUsableImage } from '@/lib/media';
import { formatPrice } from '@/lib/format';
import type { Artwork } from '@/lib/types';

interface AuthShellProps {
  /** A real listed work anchors the dark panel; null falls back to type. */
  artwork: Artwork | null;
  heading: string;
  children: React.ReactNode;
}

/**
 * Split screen for sign-in and sign-up. The left panel shows an artwork that is
 * actually on sale rather than stock photography, so the promise and the
 * catalog agree.
 */
export function AuthShell({ artwork, heading, children }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink lg:grid lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-noir lg:block">
        {artwork && isUsableImage(artwork.imageUrl) ? (
          <>
            <ArtworkImage
              src={artwork.imageUrl}
              alt={artwork.title}
              sizes="50vw"
              priority
              className="animate-ken-burns object-cover opacity-80"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-noir via-noir/25 to-transparent" />
            <div className="absolute bottom-12 left-12 right-12">
              <p className="eyebrow mb-4 text-brass-light">On the wall right now</p>
              <Link href={`/product/${artwork._id}`} className="group block max-w-md">
                <h2 className="font-serif text-[30px] leading-[1.12] text-paper">{artwork.title}</h2>
                <p className="mt-3 text-sm text-paper/65">
                  {artwork.artistName}
                  {artwork.medium ? ` · ${artwork.medium}` : ''}
                </p>
                <p className="mt-4 flex items-center gap-3 text-sm text-paper">
                  <span>{formatPrice(artwork.price)}</span>
                  <span className="rule-link eyebrow text-[10px] text-paper/60 transition-colors group-hover:text-paper">
                    View
                  </span>
                </p>
              </Link>
            </div>
          </>
        ) : (
          <div className="flex h-full flex-col justify-between p-12">
            <p className="eyebrow text-brass-light">Kalivo Art</p>
            <div className="max-w-md">
              <h2 className="font-serif text-[34px] leading-[1.1] text-paper">{heading}</h2>
              <p className="mt-5 text-sm leading-relaxed text-paper/60">
                Originals only, reviewed before they are listed, priced by the artist who made them. Nothing here is a
                print, and nothing is duplicated for a second buyer.
              </p>
            </div>
            <Link href="/discover" className="rule-link self-start text-sm text-paper/70 hover:text-paper">
              Browse the collection
            </Link>
          </div>
        )}
      </aside>

      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-8 lg:px-12">
        <div className="w-full max-w-[400px]">{children}</div>
      </main>
    </div>
  );
}
