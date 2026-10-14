'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, Share2, ShoppingBag } from 'lucide-react';
import { ArtworkImage } from './ArtworkImage';
import { useArtworkActions } from '@/hooks/useArtworkActions';
import { formatPrice } from '@/lib/format';
import type { Artwork } from '@/lib/types';

const STATUS_LABEL: Partial<Record<Artwork['status'], string>> = {
  sold: 'Sold',
  reserved: 'On hold',
};

/**
 * Starting frame shapes before the photo loads. Picked from the id so a card
 * keeps its shape between renders, and varied so a two-column masonry grid
 * staggers (one tall, one short) the way a gallery wall does.
 */
const FALLBACK_RATIOS = [4 / 5, 1, 3 / 4, 5 / 4, 2 / 3];

function fallbackRatio(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return FALLBACK_RATIOS[hash % FALLBACK_RATIOS.length];
}

/** Keeps panoramas and very tall pieces from dominating a column. */
function clampRatio(ratio: number): number {
  return Math.min(Math.max(ratio, 0.6), 1.5);
}

const ICON_BUTTON =
  'flex h-8 w-8 items-center justify-center text-ink transition-colors hover:text-brass-dark disabled:cursor-not-allowed disabled:opacity-40';

interface ProductCardProps {
  artwork: Artwork;
  onToggleSave?: (artworkId: string, isSaved: boolean) => void;
}

export function ProductCard({ artwork, onToggleSave }: ProductCardProps) {
  const { addToCart, openCart, saveArtwork, share, pendingId } = useArtworkActions();
  const [ratio, setRatio] = useState(() => fallbackRatio(artwork._id));
  const [isSaved, setIsSaved] = useState<boolean>(Boolean(artwork.isSaved));
  const busy = pendingId === artwork._id;
  const sold = artwork.status === 'sold';
  const onHold = artwork.status === 'reserved';
  const href = `/product/${artwork._id}`;

  useEffect(() => {
    setIsSaved(Boolean(artwork.isSaved));
  }, [artwork.isSaved]);

  const handleToggleSave = async () => {
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);
    try {
      await saveArtwork(artwork._id, isSaved);
      onToggleSave?.(artwork._id, nextSaved);
    } catch {
      setIsSaved(!nextSaved);
    }
  };

  return (
    <article className="group flex flex-col">
      <div
        className="relative w-full overflow-hidden bg-parchment"
        style={{ aspectRatio: ratio }}
      >
        <Link href={href} aria-label={artwork.title} className="absolute inset-0">
          <ArtworkImage
            src={artwork.imageUrl}
            alt={artwork.title}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]"
            onNaturalSize={(width, height) => setRatio(clampRatio(width / height))}
          />
        </Link>

        {STATUS_LABEL[artwork.status] && (
          <span className="eyebrow absolute left-0 top-0 bg-ink px-2 py-1 text-[9px] text-paper sm:px-3 sm:py-1.5 sm:text-[10px]">
            {STATUS_LABEL[artwork.status]}
          </span>
        )}
      </div>

      <div className="mt-1.5 flex items-center gap-1 -ml-1.5">
        <button
          type="button"
          onClick={handleToggleSave}
          disabled={busy}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${artwork.title} from favourites` : `Save ${artwork.title} to favourites`}
          title={isSaved ? 'Remove from favourites' : 'Save to favourites'}
          className={ICON_BUTTON}
        >
          <Heart
            className={`h-[18px] w-[18px] transition-colors duration-200 ${
              isSaved ? 'fill-red-600 text-red-600' : 'fill-none text-ink'
            }`}
            strokeWidth={1.5}
          />
        </button>
        <button
          type="button"
          onClick={() => share(artwork.title, artwork._id)}
          aria-label={`Share ${artwork.title}`}
          className={ICON_BUTTON}
        >
          <Share2 className="h-[18px] w-[18px]" strokeWidth={1.5} />
        </button>
        {!sold && (
          <button
            type="button"
            // Once a piece is in the cart the bag becomes the way into the cart.
            onClick={() => (artwork.isInCart ? openCart() : addToCart(artwork._id))}
            disabled={busy || onHold}
            aria-label={artwork.isInCart ? 'View cart' : `Add ${artwork.title} to cart`}
            title={artwork.isInCart ? 'In cart — view cart' : 'Add to cart'}
            className={`${ICON_BUTTON} relative`}
          >
            <ShoppingBag
              className={`h-[18px] w-[18px] ${artwork.isInCart ? 'fill-brass text-brass-dark' : ''}`}
              strokeWidth={1.5}
            />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-0.5">
        <span className="text-[14px] font-semibold tracking-wide text-ink sm:text-[15px]">
          {sold ? 'Price on request' : formatPrice(artwork.price)}
        </span>
        <h3 className="line-clamp-1 text-[13px] leading-snug text-ink sm:text-[14px]">
          <Link href={href} className="transition-colors hover:text-brass-dark">
            &ldquo;{artwork.title}&rdquo;
          </Link>
        </h3>
        <Link
          href={`/discover?artist=${encodeURIComponent(artwork.artistName)}`}
          className="truncate font-serif text-[13px] italic text-graphite transition-colors hover:text-ink sm:text-[14px]"
        >
          &rarr;{artwork.artistName}
        </Link>
        {artwork.medium && <p className="truncate text-[11px] text-stone sm:text-xs">{artwork.medium}</p>}
        {artwork.dimensions && <p className="truncate text-[11px] text-stone sm:text-xs">{artwork.dimensions}</p>}
      </div>
    </article>
  );
}
