'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Promotion } from '@/lib/types';

const AUTOPLAY_MS = 5000;

/**
 * The announcement rail above the hero. With nothing published in the admin it
 * renders nothing at all rather than a placeholder a shopper might try to redeem.
 */
export function TopBannerSlider({ promotions }: { promotions: Promotion[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = promotions.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const interval = setInterval(() => setCurrentIndex((prev) => (prev + 1) % count), AUTOPLAY_MS);
    return () => clearInterval(interval);
  }, [count, paused]);

  if (count === 0) return null;

  return (
    <div
      className="relative flex h-9 w-full items-center justify-center overflow-hidden bg-noir px-4"
      aria-label="Announcements"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {promotions.map((promotion, index) => (
        <Link
          key={promotion._id}
          href={promotion.link || '/discover'}
          tabIndex={index === currentIndex ? 0 : -1}
          aria-hidden={index !== currentIndex}
          className={`eyebrow absolute inset-x-0 block truncate px-4 text-center text-[10px] text-brass-light transition-opacity duration-700 hover:text-paper ${
            index === currentIndex ? 'z-10 opacity-100' : 'z-0 opacity-0'
          }`}
        >
          {promotion.title}
          {promotion.description ? ` — ${promotion.description}` : ''}
        </Link>
      ))}
    </div>
  );
}
