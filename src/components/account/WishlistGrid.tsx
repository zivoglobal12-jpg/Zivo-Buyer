'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, Trash2 } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { useArtworkActions } from '@/hooks/useArtworkActions';
import { NOTICE, PRIMARY } from '@/lib/ui';
import type { Artwork } from '@/lib/types';

interface WishlistGridProps {
  initialArtworks: Artwork[];
}

export function WishlistGrid({ initialArtworks }: WishlistGridProps) {
  const [artworks, setArtworks] = useState<Artwork[]>(() =>
    initialArtworks.map((a) => ({ ...a, isSaved: true }))
  );
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());
  const { saveArtwork, pendingId } = useArtworkActions();

  const handleToggleSave = (artworkId: string, isSaved: boolean) => {
    setRemovedIds((prev) => {
      const next = new Set(prev);
      if (!isSaved) {
        next.add(artworkId);
      } else {
        next.delete(artworkId);
      }
      return next;
    });
  };

  const handleExplicitRemove = async (artwork: Artwork) => {
    const isCurrentlySaved = !removedIds.has(artwork._id);
    if (!isCurrentlySaved) return;

    setRemovedIds((prev) => new Set(prev).add(artwork._id));
    try {
      await saveArtwork(artwork._id, true);
    } catch {
      setRemovedIds((prev) => {
        const next = new Set(prev);
        next.delete(artwork._id);
        return next;
      });
    }
  };

  const activeArtworks = artworks.filter((a) => !removedIds.has(a._id));

  if (activeArtworks.length === 0 && artworks.length > 0 && removedIds.size === artworks.length) {
    return (
      <div className={`${NOTICE} py-10`}>
        <h2 className="font-serif text-[22px] text-ink">All artworks removed from favourites</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-graphite">
          You have unfavourited all pieces in your list. Browse the collection to discover more original works.
        </p>
        <Link href="/discover" className={`${PRIMARY} mt-7 inline-block`}>
          Browse artworks
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="columns-2 gap-x-3 sm:gap-x-6 md:columns-3 [&>*]:mb-7 sm:[&>*]:mb-10 [&>*]:break-inside-avoid">
        {artworks.map((artwork) => {
          const isSaved = !removedIds.has(artwork._id);
          return (
            <div key={artwork._id} className="relative group/fav">
              <ProductCard
                artwork={{ ...artwork, isSaved }}
                onToggleSave={handleToggleSave}
              />
              <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleExplicitRemove(artwork)}
                  disabled={pendingId === artwork._id || !isSaved}
                  className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-stone transition-colors hover:text-red-600 disabled:opacity-40"
                  title="Remove from favourites"
                >
                  <Trash2 className="h-3 w-3" />
                  {isSaved ? 'Unfavourite' : 'Removed'}
                </button>
                <span className="text-[10px] text-stone">
                  {isSaved ? 'In favourites' : 'Unfavourited'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
