'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ArtworkImage } from './ArtworkImage';
import type { Promotion } from '@/lib/types';

const AUTOPLAY_MS = 5000;

interface PromoCard {
  key: string;
  /** Overlay: type sits on the photo. Stamp: a cream label card, like a gallery tag. */
  variant: 'overlay' | 'stamp';
  title: string;
  description?: string;
  href: string;
  imageUrl?: string;
}

interface PromoCardsProps {
  /** Active offers from /api/buyer-offers/active, as published in the admin panel. */
  promotions: Promotion[];
}

/**
 * One card per active admin offer and nothing else, so the rail only ever
 * advertises what the admin panel has published. The two looks alternate so
 * the rail reads like a curated wall.
 */
function buildCards({ promotions }: PromoCardsProps): PromoCard[] {
  return promotions.map((promotion, index) => ({
    key: promotion._id,
    variant: index % 2 === 0 ? 'overlay' : 'stamp',
    title: promotion.title,
    description: promotion.description,
    href: promotion.link || '/discover',
    imageUrl: promotion.imageUrl,
  }));
}

function Card({ card, priority }: { card: PromoCard; priority: boolean }) {
  return (
    <Link
      href={card.href}
      className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-plum shadow-frame"
    >
      <ArtworkImage
        src={card.imageUrl}
        alt={card.title}
        priority={priority}
        sizes="(max-width: 640px) 80vw, (max-width: 1024px) 45vw, 30vw"
        className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
      />

      {card.variant === 'overlay' ? (
        <>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-noir/90 via-noir/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-center text-paper">
            <p className="eyebrow mb-2 text-[10px] text-brass-light">Offer</p>
            <h3 className="font-serif text-[28px] leading-[1.1] sm:text-[30px]">
              {card.title}
            </h3>
            {card.description && (
              <p className="mx-auto mt-2 line-clamp-2 max-w-[26ch] text-[13px] leading-snug text-paper/75">
                {card.description}
              </p>
            )}
            <span className="mt-3 inline-block border-b border-paper/60 pb-0.5 text-[11px] uppercase tracking-[0.18em] text-paper transition-colors group-hover:border-brass-light group-hover:text-brass-light">
              Shop now
            </span>
          </div>
        </>
      ) : (
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
          {/* Cream gallery tag with a perforated edge */}
          <div className="max-w-[70%] bg-[#f3e9d2] p-1 shadow-lg">
            <div className="border border-dashed border-brass-dark/40 px-4 py-3 text-center">
              <p className="text-[9px] uppercase tracking-[0.2em] text-brass-dark">Offer</p>
              <h3 className="font-serif text-[22px] leading-[1.05] text-ink">{card.title}</h3>
              {card.description && (
                <p className="mt-1.5 line-clamp-3 text-[10px] leading-snug text-graphite">{card.description}</p>
              )}
            </div>
          </div>
          <span className="mb-1 border-b border-paper/70 pb-0.5 text-[11px] text-paper drop-shadow transition-colors group-hover:text-brass-light">
            Shop now
          </span>
        </div>
      )}
    </Link>
  );
}

/**
 * Offer cards in a swipeable rail: one card and a peek of the next. Shown on
 * phones and tablets; laptops get the full-width HeroSlider instead. Autoplays
 * until the visitor touches it.
 */
export function PromoCards(props: PromoCardsProps) {
  const cards = buildCards(props);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [interacted, setInteracted] = useState(false);

  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current;
    const target = track?.children[index] as HTMLElement | undefined;
    if (!track || !target) return;
    track.scrollTo({ left: target.offsetLeft - track.offsetLeft, behavior: 'smooth' });
  }, []);

  // Which card is in front follows the scroll position, however it got there.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const children = Array.from(track.children) as HTMLElement[];
      const left = track.scrollLeft;
      let nearest = 0;
      children.forEach((child, index) => {
        if (Math.abs(child.offsetLeft - track.offsetLeft - left) < Math.abs(children[nearest].offsetLeft - track.offsetLeft - left)) {
          nearest = index;
        }
      });
      setActive(nearest);
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => track.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (interacted || cards.length <= 1) return;
    const timer = setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      scrollToIndex(atEnd ? 0 : active + 1);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [active, interacted, cards.length, scrollToIndex]);

  if (cards.length === 0) return null;

  const stop = () => setInteracted(true);

  return (
    <section aria-label="Offers and collections" className="border-b border-line bg-paper py-6 sm:py-10">
      <div className="mx-auto max-w-[1400px]">
        <div
          ref={trackRef}
          onPointerDown={stop}
          onWheel={stop}
          onFocus={stop}
          className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 sm:gap-5 sm:scroll-px-6 sm:px-6 lg:scroll-px-8 lg:px-8"
        >
          {cards.map((card, index) => (
            <div key={card.key} className="w-[78vw] flex-none snap-start sm:w-[44vw] lg:w-[calc((100%-2.5rem)/3.2)]">
              <Card card={card} priority={index === 0} />
            </div>
          ))}
        </div>

        {cards.length > 1 && (
          <div className="mt-5 flex items-center justify-center gap-4 px-4">
            <button
              type="button"
              onClick={() => {
                stop();
                scrollToIndex(Math.max(active - 1, 0));
              }}
              aria-label="Previous card"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-line-strong text-graphite transition-colors hover:border-ink hover:text-ink sm:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5">
              {cards.map((card, index) => (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => {
                    stop();
                    scrollToIndex(index);
                  }}
                  aria-label={`Show card ${index + 1}`}
                  aria-current={index === active}
                  className={`h-1.5 rounded-full transition-all ${index === active ? 'w-6 bg-ink' : 'w-1.5 bg-mist'}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                stop();
                scrollToIndex(Math.min(active + 1, cards.length - 1));
              }}
              aria-label="Next card"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-line-strong text-graphite transition-colors hover:border-ink hover:text-ink sm:flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
