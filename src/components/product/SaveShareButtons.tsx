'use client';

import { useEffect, useState } from 'react';
import { Heart, Share2 } from 'lucide-react';
import { useArtworkActions } from '@/hooks/useArtworkActions';
import type { Artwork } from '@/lib/types';

export function SaveShareButtons({ artwork }: { artwork: Artwork }) {
  const { saveArtwork, share, pendingId } = useArtworkActions();
  const [isSaved, setIsSaved] = useState<boolean>(Boolean(artwork.isSaved));
  const busy = pendingId === artwork._id;

  useEffect(() => {
    setIsSaved(Boolean(artwork.isSaved));
  }, [artwork.isSaved]);

  const handleToggleSave = async () => {
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);
    try {
      await saveArtwork(artwork._id, isSaved);
    } catch {
      setIsSaved(!nextSaved);
    }
  };

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={handleToggleSave}
        disabled={busy}
        aria-pressed={isSaved}
        aria-label={isSaved ? 'Remove from favourites' : 'Save to favourites'}
        title={isSaved ? 'Remove from favourites' : 'Save to favourites'}
        className={`flex h-11 w-11 items-center justify-center border bg-paper transition-colors disabled:opacity-50 ${
          isSaved
            ? 'border-red-600 text-red-600'
            : 'border-line-strong text-ink hover:border-ink'
        }`}
      >
        <Heart
          className={`h-5 w-5 transition-colors duration-200 ${
            isSaved ? 'fill-red-600 text-red-600' : 'fill-none text-ink'
          }`}
        />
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
