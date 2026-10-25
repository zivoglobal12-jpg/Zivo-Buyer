'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatPrice } from '@/lib/format';

const KEY = 'kalivo_recently_viewed';
const MAX = 12;

export interface ViewedItem {
  id: string;
  title: string;
  artistName: string;
  imageUrl: string;
  price: number;
}

function read(): ViewedItem[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list.filter((i) => i && typeof i.id === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Remembers this artwork on the device and shows the other works the visitor
 * looked at recently (newest first). Nothing is sent to the server.
 */
export function RecentlyViewed({ current }: { current: ViewedItem }) {
  const [items, setItems] = useState<ViewedItem[]>([]);

  useEffect(() => {
    const previous = read().filter((i) => i.id !== current.id);
    setItems(previous.slice(0, 8));
    try {
      localStorage.setItem(KEY, JSON.stringify([current, ...previous].slice(0, MAX)));
    } catch {
      /* storage blocked: the rail simply stays empty */
    }
  }, [current]);

  if (!items.length) return null;

  return (
    <section className="mx-auto w-full max-w-[1400px] px-4 pb-16 sm:px-6 lg:px-8" aria-labelledby="recently-viewed">
      <div className="mb-6 flex items-end justify-between gap-4 border-t border-line pt-10">
        <div>
          <p className="eyebrow text-[10px] text-brass">Your trail</p>
          <h2 id="recently-viewed" className="mt-2 font-serif text-[26px] leading-tight text-ink">
            Recently viewed
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            try {
              localStorage.setItem(KEY, JSON.stringify([current]));
            } catch {
              /* ignore */
            }
            setItems([]);
          }}
          className="rule-link text-xs uppercase tracking-[0.16em] text-stone hover:text-ink"
        >
          Clear
        </button>
      </div>
      <ul className="hide-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {items.map((item) => (
          <li key={item.id} className="w-[46%] shrink-0 snap-start sm:w-[220px]">
            <Link href={`/product/${item.id}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden bg-parchment">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    sizes="(min-width: 640px) 220px, 46vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                ) : null}
              </div>
              <p className="mt-3 truncate font-serif text-[15px] text-ink">{item.title}</p>
              <p className="truncate text-xs text-stone">{item.artistName}</p>
              <p className="mt-1 text-sm text-ink">{formatPrice(item.price)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
