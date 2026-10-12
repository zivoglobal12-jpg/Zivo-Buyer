'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ArtworkImage } from './ArtworkImage';
import { formatPrice } from '@/lib/format';
import type { Artwork, Promotion } from '@/lib/types';

const AUTOPLAY_MS = 6000;

interface Slide {
  key: string;
  eyebrow: string;
  title: string;
  description?: string;
  href: string;
  ctaLabel: string;
  imageUrl?: string;
  imageAlt: string;
  meta?: string;
}

interface HeroSliderProps {
  promotions: Promotion[];
  /** When no campaign is live, the hero shows a real piece from the collection. */
  featured?: Artwork | null;
}

function buildSlides(promotions: Promotion[], featured?: Artwork | null): Slide[] {
  if (promotions.length > 0) {
    return promotions.map((promotion) => ({
      key: promotion._id,
      eyebrow: 'Kalivo Art',
      title: promotion.title,
      description: promotion.description,
      href: promotion.link || '/discover',
      ctaLabel: 'View offer',
      imageUrl: promotion.imageUrl,
      imageAlt: promotion.title,
    }));
  }

  if (featured) {
    return [
      {
        key: featured._id,
        eyebrow: 'From the collection',
        title: featured.title,
        description: [featured.artistName, featured.medium, featured.year]
          .filter(Boolean)
          .join(' · '),
        href: `/product/${featured._id}`,
        ctaLabel: 'View this work',
        imageUrl: featured.imageUrl,
        imageAlt: `${featured.title} by ${featured.artistName}`,
        meta: formatPrice(featured.price),
      },
    ];
  }

  return [];
}

export function HeroSlider({ promotions, featured }: HeroSliderProps) {
  const slides = buildSlides(promotions, featured);
  const count = slides.length;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback(
    (index: number) => {
      if (count === 0) return;
      setCurrentIndex(((index % count) + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (count <= 1 || paused) return;
    const interval = setInterval(() => goTo(currentIndex + 1), AUTOPLAY_MS);
    return () => clearInterval(interval);
  }, [count, currentIndex, goTo, paused]);

  if (count === 0) {
    // No campaign and nothing published yet: say so plainly over a real panel
    // instead of dressing the page up with stock photography.
    return (
      <section className="relative overflow-hidden border-b border-line bg-parchment">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-10 px-4 py-20 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <p className="eyebrow mb-5 text-brass">Kalivo Art</p>
            <h1 className="font-serif text-[38px] leading-[1.08] tracking-[-0.02em] text-ink sm:text-[56px]">
              Live with what
              <br />
              inspires you.
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-graphite">
              Original work from emerging and established artists, reviewed by our curators and delivered with a
              certificate of authenticity.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/discover"
                className="eyebrow group inline-flex items-center gap-2 bg-ink px-7 py-3.5 text-[11px] text-paper transition-colors hover:bg-brass-dark"
              >
                Browse the collection
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/artists" className="eyebrow rule-link text-[11px] text-graphite hover:text-ink">
                Meet the artists
              </Link>
            </div>
          </div>
          <p className="max-w-xs border-l border-line-strong pl-5 text-xs leading-relaxed text-stone">
            The collection is being prepared. New pieces appear here as soon as our curators approve them.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="relative h-[78vh] min-h-[520px] w-full overflow-hidden bg-noir group"
      aria-roledescription="carousel"
      aria-label="Featured on Kalivo Art"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((slide, index) => {
        const active = index === currentIndex;
        return (
          <div
            key={slide.key}
            className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${
              active ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
            }`}
            aria-hidden={!active}
          >
            {slide.imageUrl ? (
              <Image
                src={slide.imageUrl}
                alt={slide.imageAlt}
                fill
                priority={index === 0}
                sizes="100vw"
                className={`object-cover ${active ? 'animate-ken-burns' : ''}`}
              />
            ) : (
              <div className="absolute inset-0">
                <ArtworkImage src="" alt={slide.imageAlt} sizes="100vw" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-r from-noir/85 via-noir/45 to-noir/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-noir/70 via-transparent to-transparent" />

            <div className="relative z-10 mx-auto flex h-full max-w-[1400px] items-end px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
              <div
                className={`max-w-2xl transition-all duration-700 ${
                  active ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                }`}
              >
                <p className="eyebrow mb-4 text-brass-light">{slide.eyebrow}</p>
                <h1 className="font-serif text-[34px] leading-[1.06] tracking-[-0.02em] text-paper sm:text-[52px] lg:text-[64px]">
                  {slide.title}
                </h1>
                {slide.description && (
                  <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-paper/75">{slide.description}</p>
                )}
                <div className="mt-8 flex flex-wrap items-center gap-6">
                  <Link
                    href={slide.href}
                    className="eyebrow group inline-flex items-center gap-2 bg-paper px-7 py-3.5 text-[11px] text-ink transition-colors hover:bg-brass-light"
                  >
                    {slide.ctaLabel}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  {slide.meta ? (
                    <span className="font-serif text-lg text-paper/90">{slide.meta}</span>
                  ) : (
                    <Link href="/discover" className="eyebrow rule-link text-[11px] text-paper/75 hover:text-paper">
                      Browse all originals
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <div className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 sm:flex lg:right-8">
        <button
          type="button"
          onClick={() => goTo(currentIndex - 1)}
          aria-label="Previous slide"
          className="flex h-11 w-11 items-center justify-center border border-paper/30 text-paper/80 backdrop-blur-sm transition-colors hover:border-paper hover:bg-paper hover:text-ink"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => goTo(currentIndex + 1)}
          aria-label="Next slide"
          className="flex h-11 w-11 items-center justify-center border border-paper/30 text-paper/80 backdrop-blur-sm transition-colors hover:border-paper hover:bg-paper hover:text-ink"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 lg:left-auto lg:right-8 lg:translate-x-0">
        {slides.map((slide, index) => (
          <button
            key={slide.key}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Go to slide ${index + 1}: ${slide.title}`}
            aria-current={index === currentIndex}
            className={`h-[2px] transition-all duration-500 ${
              index === currentIndex ? 'w-12 bg-brass-light' : 'w-6 bg-paper/40 hover:bg-paper/70'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
