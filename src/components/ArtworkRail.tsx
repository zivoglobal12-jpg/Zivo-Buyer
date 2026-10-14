'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductCard } from './ProductCard';
import type { Artwork } from '@/lib/types';

interface ArtworkRailProps {
  title: string;
  artworks: Artwork[];
  eyebrow?: string;
  description?: string;
  /** Optional "view all" destination rendered beside the heading. */
  href?: string;
  hrefLabel?: string;
  emptyMessage?: string;
}

/**
 * A horizontally scrolling row of artwork cards. The arrows scroll by exactly
 * one card so the row never ends up half-advanced, and they disable themselves
 * at each end.
 */
export function ArtworkRail({
  title,
  artworks,
  eyebrow,
  description,
  href,
  hrefLabel = 'View all',
  emptyMessage = 'Nothing here yet.',
}: ArtworkRailProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { scrollLeft, scrollWidth, clientWidth } = track;
    setEdges({ atStart: scrollLeft <= 1, atEnd: scrollLeft + clientWidth >= scrollWidth - 1 });
  }, []);

  useEffect(() => {
    measure();
    const track = trackRef.current;
    if (!track) return;
    track.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      track.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [measure, artworks.length]);

  const scrollByCard = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = track.firstElementChild as HTMLElement | null;
    const amount = firstCard ? firstCard.offsetWidth + 16 : track.clientWidth * 0.8;
    track.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  const arrowClass =
    'flex h-10 w-10 items-center justify-center border transition-colors disabled:cursor-not-allowed';

  return (
    <section className="mx-auto w-full max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="mb-8 flex flex-col gap-5 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow && <p className="eyebrow mb-2.5 text-brass">{eyebrow}</p>}
          <h2 className="font-serif text-[24px] leading-tight tracking-[-0.01em] text-ink sm:text-[30px]">{title}</h2>
          {description && <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone">{description}</p>}
        </div>

        <div className="flex items-center gap-4">
          {href && artworks.length > 0 && (
            <Link href={href} className="eyebrow rule-link whitespace-nowrap text-[11px] text-graphite hover:text-ink">
              {hrefLabel}
            </Link>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={edges.atStart}
              aria-label={`Scroll ${title} left`}
              className={`${arrowClass} border-line-strong text-graphite hover:border-ink hover:bg-ink hover:text-paper disabled:border-line disabled:text-mist`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={edges.atEnd}
              aria-label={`Scroll ${title} right`}
              className={`${arrowClass} border-line-strong text-graphite hover:border-ink hover:bg-ink hover:text-paper disabled:border-line disabled:text-mist`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {artworks.length === 0 ? (
        <p className="border border-dashed border-line-strong py-14 text-center text-sm text-stone">{emptyMessage}</p>
      ) : (
        <div ref={trackRef} className="hide-scrollbar flex snap-x gap-3 sm:gap-6 overflow-x-auto pb-2">
          {artworks.map((artwork) => (
            <div key={artwork._id} className="w-[44vw] flex-none snap-start sm:w-[46vw] lg:w-[calc(25%-1.125rem)]">
              <ProductCard artwork={artwork} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
