import Link from 'next/link';
import { ArtworkImage } from './ArtworkImage';
import { formatPrice } from '@/lib/format';
import type { ArtistSummary } from '@/lib/types';

/**
 * An artist row built from the live collection: the featured image is one of
 * their own published works, not a stock photo.
 */
export function ArtistTile({ artist }: { artist: ArtistSummary }) {
  const href = `/discover?artist=${encodeURIComponent(artist.artistName)}`;
  const categories = artist.categories.filter(Boolean);

  return (
    <Link href={href} className="group flex flex-col">
      <div className="relative mb-4 aspect-square w-full overflow-hidden border border-line bg-parchment transition-colors duration-500 group-hover:border-ink">
        <ArtworkImage
          src={artist.featuredImage}
          alt={artist.artistName}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]"
        />
      </div>
      <p className="eyebrow mb-2 text-[10px] text-brass">Artist</p>
      <h3 className="font-serif text-[19px] leading-tight text-ink transition-colors group-hover:text-brass-dark">
        {artist.artistName}
      </h3>
      <p className="mt-1.5 text-xs text-graphite">
        {artist.artworkCount} {artist.artworkCount === 1 ? 'work' : 'works'} · from {formatPrice(artist.lowestPrice)}
      </p>
      {categories.length > 0 && <p className="mt-1 truncate text-xs text-stone">{categories.join(', ')}</p>}
    </Link>
  );
}
