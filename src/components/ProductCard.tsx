'use client';

import Link from 'next/link';
import { Heart, Plus, Check, Share2 } from 'lucide-react';
import { ArtworkImage } from './ArtworkImage';
import { useArtworkActions } from '@/hooks/useArtworkActions';
import { formatPrice } from '@/lib/format';
import type { Artwork } from '@/lib/types';

const STATUS_LABEL: Partial<Record<Artwork['status'], string>> = {
  sold: 'Sold',
  reserved: 'On hold',
};

export function ProductCard({ artwork }: { artwork: Artwork }) {
  const { addToCart, saveArtwork, share, pendingId } = useArtworkActions();
  const busy = pendingId === artwork._id;
  const sold = artwork.status === 'sold';
  const onHold = artwork.status === 'reserved';
  const href = `/product/${artwork._id}`;

  const detail = [artwork.medium, artwork.dimensions].filter(Boolean).join(' · ');

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden border border-line bg-parchment transition-colors duration-500 group-hover:border-ink">
        <Link href={href} aria-label={artwork.title} className="absolute inset-0">
          <ArtworkImage
            src={artwork.imageUrl}
            alt={artwork.title}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
          />
        </Link>

        {STATUS_LABEL[artwork.status] && (
          <span className="eyebrow absolute left-0 top-0 bg-ink px-3 py-1.5 text-[10px] text-paper">
            {STATUS_LABEL[artwork.status]}
          </span>
        )}

        <div className="absolute right-2 top-2 flex flex-col gap-2 opacity-100 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
          <button
            type="button"
            onClick={() => saveArtwork(artwork._id, Boolean(artwork.isSaved))}
            disabled={busy}
            aria-pressed={Boolean(artwork.isSaved)}
            aria-label={artwork.isSaved ? `Remove ${artwork.title} from saved` : `Save ${artwork.title}`}
            className={`flex h-9 w-9 items-center justify-center border bg-paper/95 backdrop-blur transition-colors disabled:opacity-50 ${
              artwork.isSaved
                ? 'border-ink text-ink'
                : 'border-line-strong text-stone hover:border-ink hover:text-ink'
            }`}
          >
            <Heart className={`h-4 w-4 ${artwork.isSaved ? 'fill-ink' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => share(artwork.title, artwork._id)}
            aria-label={`Share ${artwork.title}`}
            className="flex h-9 w-9 items-center justify-center border border-line-strong bg-paper/95 text-stone backdrop-blur transition-colors hover:border-ink hover:text-ink"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>

        {!sold && (
          <div className="absolute inset-x-0 bottom-0 translate-y-0 p-2.5 opacity-100 transition-all duration-300 md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={() => addToCart(artwork._id)}
              disabled={busy || onHold}
              className="eyebrow flex w-full items-center justify-center gap-2 bg-ink px-4 py-3 text-[10px] text-paper transition-colors hover:bg-brass-dark disabled:cursor-not-allowed disabled:bg-mist disabled:text-paper"
            >
              {onHold ? (
                'On hold'
              ) : artwork.isInCart ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  In cart
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  {busy ? 'Adding…' : 'Add to cart'}
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-1">
        <h3 className="font-serif text-[17px] leading-snug text-ink">
          <Link href={href} className="transition-colors hover:text-brass-dark">
            {artwork.title}
          </Link>
        </h3>
        <Link
          href={`/discover?artist=${encodeURIComponent(artwork.artistName)}`}
          className="text-[13px] text-graphite transition-colors hover:text-ink"
        >
          {artwork.artistName}
        </Link>
        {detail && <p className="mt-0.5 text-xs leading-relaxed text-stone">{detail}</p>}
        <span className="mt-2 text-[13px] font-semibold tracking-wide text-ink">
          {sold ? 'Price on request' : formatPrice(artwork.price)}
        </span>
      </div>
    </article>
  );
}
