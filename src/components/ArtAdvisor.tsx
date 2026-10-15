import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ArtworkImage } from './ArtworkImage';
import type { Artwork, StorefrontContent } from '@/lib/types';

/**
 * "Complimentary art advice" band. Copy, button and photo come from SELL →
 * Storefront Content → Art Advisor. With no photo uploaded, the band draws a
 * room in CSS — a warm wall, an oak floor and a leaning frame — holding a real
 * piece from the collection.
 */
export function ArtAdvisor({
  advisor,
  artwork,
}: {
  advisor: StorefrontContent['advisor'];
  artwork: Artwork | null;
}) {
  if (!advisor.enabled || !advisor.title) return null;

  return (
    <section aria-labelledby="art-advice-title" className="relative bg-paper py-10 sm:py-16">
      <div className="relative mx-auto max-w-[1400px] sm:px-6 lg:px-8">
        <div className="relative h-[620px] overflow-hidden sm:h-[560px] lg:h-[600px]">
          {advisor.imageUrl ? (
            <ArtworkImage src={advisor.imageUrl} alt="" sizes="(max-width: 1400px) 100vw, 1400px" className="object-cover" />
          ) : (
            <RoomScene artwork={artwork} />
          )}
        </div>

        {/* Cream card with the clipped corner */}
        <div className="relative z-10 mx-4 -mt-[260px] sm:absolute sm:bottom-24 sm:left-12 sm:mx-0 sm:mt-0 sm:w-[460px] lg:left-20 lg:w-[520px]">
          <div
            className="bg-[#f7f1dc] px-7 py-8 sm:px-10 sm:py-10"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 72%, 82% 100%, 0 100%)' }}
          >
            <h2 id="art-advice-title" className="text-[26px] leading-tight tracking-[-0.01em] text-ink sm:text-[30px]">
              {advisor.title}
            </h2>
            {advisor.body && <p className="mt-4 text-[15px] leading-relaxed text-graphite sm:text-base">{advisor.body}</p>}
            {advisor.ctaLabel && advisor.ctaLink ? (
              <Link
                href={advisor.ctaLink}
                className="group mt-6 inline-flex items-center gap-3 text-[13px] uppercase tracking-[0.12em] text-ink"
              >
                {advisor.ctaLabel}
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" strokeWidth={1.5} />
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function RoomScene({ artwork }: { artwork: Artwork | null }) {
  return (
    <>
      <div className="absolute inset-0 bg-gradient-to-br from-[#e9dfd3] via-[#e2d5c6] to-[#cfbfae]" />
      {/* Soft window light across the wall */}
      <div className="absolute -left-1/4 top-0 h-full w-3/4 rotate-12 bg-gradient-to-r from-transparent via-white/25 to-transparent blur-2xl" />
      {/* Oak floor */}
      <div
        className="absolute inset-x-0 bottom-0 h-[24%] bg-[#b98b5e]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(0,0,0,0.06) 0 1px, transparent 1px 120px), linear-gradient(180deg, #c99a6a 0%, #a8774b 100%)',
        }}
      />
      <div className="absolute inset-x-0 bottom-[24%] h-3 bg-gradient-to-b from-[#f4ede4] to-[#ddd0c0]" />

      {/* The leaning frame */}
      <div className="absolute bottom-[36%] right-[6%] w-[58%] max-w-[300px] sm:bottom-[20%] sm:max-w-[420px] sm:right-[10%] sm:w-[40%] lg:right-[14%] lg:w-[30%]">
        <div className="origin-bottom sm:-rotate-[2.5deg] bg-gradient-to-br from-[#d9b98d] to-[#b8925f] p-[3.5%] shadow-[18px_24px_40px_-12px_rgba(60,40,20,0.45)]">
          <div className="bg-[#fbf8f2] p-[7%]">
            <div className="relative aspect-[3/4] overflow-hidden bg-parchment">
              {artwork ? (
                <ArtworkImage
                  src={artwork.imageUrl}
                  alt={`${artwork.title} by ${artwork.artistName}`}
                  sizes="(max-width: 640px) 60vw, 30vw"
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#efe6d8] to-[#d8c7ae]" />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
