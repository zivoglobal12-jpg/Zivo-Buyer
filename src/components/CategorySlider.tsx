'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ArtworkImage } from './ArtworkImage';
import type { CategoryTile, SectionCopy } from '@/lib/types';

/**
 * Category browsing rail. Tiles are the categories the buyer can actually buy
 * from, each labelled with how many works it holds.
 */
export function CategorySlider({ categories, copy }: { categories: CategoryTile[]; copy?: SectionCopy }) {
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
  }, [measure, categories.length]);

  const scroll = (direction: 'left' | 'right') => {
    const track = trackRef.current;
    if (!track) return;
    const firstItem = track.firstElementChild as HTMLElement | null;
    const amount = firstItem ? firstItem.offsetWidth + 16 : track.clientWidth / 4;
    track.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  const arrowClass =
    'flex h-10 w-10 items-center justify-center border transition-colors disabled:cursor-not-allowed';

  return (
    <section className="border-y border-line bg-parchment">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {copy?.eyebrow && <p className="eyebrow mb-2.5 text-brass">{copy.eyebrow}</p>}
            <h2 className="font-serif text-[24px] leading-tight tracking-[-0.01em] text-ink sm:text-[30px]">
              {copy?.title}
            </h2>
            {copy?.description && <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone">{copy.description}</p>}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scroll('left')}
              disabled={edges.atStart}
              aria-label="Scroll categories left"
              className={`${arrowClass} border-line-strong text-graphite hover:border-ink hover:bg-ink hover:text-paper disabled:border-line disabled:text-mist`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scroll('right')}
              disabled={edges.atEnd}
              aria-label="Scroll categories right"
              className={`${arrowClass} border-line-strong text-graphite hover:border-ink hover:bg-ink hover:text-paper disabled:border-line disabled:text-mist`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {categories.length === 0 ? (
          <p className="border border-dashed border-line-strong py-14 text-center text-sm text-stone">
            Categories are being prepared.{' '}
            <Link href="/discover" className="text-ink underline underline-offset-4">
              Browse all artworks
            </Link>{' '}
            instead.
          </p>
        ) : (
          <div ref={trackRef} className="hide-scrollbar flex snap-x gap-4 overflow-x-auto pb-2">
            {categories.map((cat, i) => (
              <Link
                key={cat._id || `${cat.value}-${i}`}
                href={`/discover?category=${encodeURIComponent(cat.value)}`}
                className="group relative flex aspect-[3/4] w-[44vw] flex-none snap-start overflow-hidden border border-line bg-linen sm:w-[calc(33.333%-0.667rem)] lg:w-[calc(20%-0.96rem)] sm:aspect-[4/5]"
              >
                <ArtworkImage
                  src={cat.imageUrl}
                  alt={cat.label}
                  sizes="(max-width: 640px) 44vw, (max-width: 1024px) 30vw, 19vw"
                  className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-noir/80 via-noir/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-serif text-[17px] leading-tight text-paper">{cat.label}</p>
                  {typeof cat.count === 'number' && (
                    <p className="eyebrow mt-1.5 text-[10px] text-paper/65">
                      {cat.count} {cat.count === 1 ? 'work' : 'works'}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
