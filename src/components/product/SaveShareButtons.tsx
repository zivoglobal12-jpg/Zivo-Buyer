'use client';

import { Heart, Share2 } from 'lucide-react';
import { useArtworkActions } from '@/hooks/useArtworkActions';
import type { Artwork } from '@/lib/types';

export function SaveShareButtons({ artwork }: { artwork: Artwork }) {
  const { saveArtwork, share, pendingId } = useArtworkActions();
  const busy = pendingId === artwork._id;

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => saveArtwork(artwork._id, Boolean(artwork.isSaved))}
        disabled={busy}
        aria-pressed={Boolean(artwork.isSaved)}
        aria-label={artwork.isSaved ? 'Remove from saved artworks' : 'Save this artwork'}
        title={artwork.isSaved ? 'Saved' : 'Save'}
        className={`flex h-11 w-11 items-center justify-center border bg-paper transition-colors disabled:opacity-50 ${
          artwork.isSaved
            ? 'border-ink text-ink'
            : 'border-line-strong text-stone hover:border-ink hover:text-ink'
        }`}
      >
        <Heart className={`h-5 w-5 ${artwork.isSaved ? 'fill-ink' : ''}`} />
      </button>
      <button
        type="button"
        onClick={() => share(artwork.title, artwork._id)}
        aria-label="Share this artwork"
        title="Share"
        className="flex h-11 w-11 items-center justify-center border border-line-strong bg-paper text-stone transition-colors hover:border-ink hover:text-ink"
      >
        <Share2 className="h-5 w-5" />
      </button>
    </div>
  );
}
