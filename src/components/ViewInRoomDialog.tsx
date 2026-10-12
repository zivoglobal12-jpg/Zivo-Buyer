'use client';

import { useState } from 'react';
import { X, Maximize } from 'lucide-react';
import { isUsableImage } from '@/lib/media';
import type { Artwork } from '@/lib/types';

/**
 * Wall finishes rather than photographs: the point of this dialog is scale, and
 * a rendered wall cannot 404, license-block or misrepresent a buyer's room.
 */
const WALLS = [
  { id: 'gallery', label: 'Gallery white', bg: '#fbfaf8', floor: '#ebe6db', trim: '#d2cabb' },
  { id: 'warm', label: 'Warm linen', bg: '#f4f1ea', floor: '#e0d8c8', trim: '#c3baa7' },
  { id: 'noir', label: 'Deep charcoal', bg: '#2a2724', floor: '#1b1917', trim: '#4b4740' },
];

export function ViewInRoomButton({ artwork }: { artwork: Artwork }) {
  const [open, setOpen] = useState(false);
  const [wall, setWall] = useState(WALLS[0]);
  const [width, setWidth] = useState(38);
  const [height, setHeight] = useState(46);

  const dimensions = artwork.dimensions?.trim();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex flex-1 items-center justify-center gap-2 border border-line-strong bg-paper px-6 py-3 text-xs uppercase tracking-[0.18em] text-ink transition-colors hover:border-ink hover:bg-parchment"
      >
        <Maximize className="h-4 w-4" />
        View in room
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-noir/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${artwork.title} at scale`}
        >
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-paper">
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
              <div>
                <p className="eyebrow text-brass">Scale preview</p>
                <h2 className="mt-2 font-serif text-[22px] leading-tight text-ink">{artwork.title}</h2>
                <p className="mt-1 text-xs text-stone">{artwork.artistName}{artwork.dimensions ? ` · ${artwork.dimensions}` : ''}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close preview"
                className="p-2 text-stone transition-colors hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              className="relative aspect-[16/10] w-full overflow-hidden"
              style={{ backgroundColor: wall.bg }}
            >
              <div className="absolute inset-x-0 bottom-0 h-[18%]" style={{ backgroundColor: wall.floor }} />
              <div className="absolute inset-x-0 bottom-[18%] h-px" style={{ backgroundColor: wall.trim }} />

              {isUsableImage(artwork.imageUrl) ? (
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2 bg-paper p-2 shadow-2xl"
                  style={{ left: '50%', top: `${height}%`, width: `${width}%` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- runtime remote image with unknown intrinsic size; this modal is not an LCP element */}
                  <img src={artwork.imageUrl} alt={artwork.title} className="block h-auto w-full" />
                </div>
              ) : (
                <div
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center border-2 border-dashed"
                  style={{ left: '50%', top: `${height}%`, width: `${width}%`, aspectRatio: '4 / 5', borderColor: wall.trim }}
                >
                  <span className="eyebrow text-[10px]" style={{ color: wall.trim }}>
                    No image on file
                  </span>
                </div>
              )}
            </div>

            <div className="grid gap-6 p-5 sm:grid-cols-2">
              <div className="space-y-3">
                <span className="eyebrow block text-[10px] text-stone">Wall</span>
                <div className="flex flex-wrap gap-2">
                  {WALLS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setWall(option)}
                      aria-pressed={wall.id === option.id}
                      className={`flex items-center gap-2 border px-3 py-2 text-xs transition-colors ${
                        wall.id === option.id
                          ? 'border-ink bg-ink text-paper'
                          : 'border-line-strong bg-paper text-graphite hover:border-ink hover:text-ink'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 border border-line-strong"
                        style={{ backgroundColor: option.bg }}
                        aria-hidden
                      />
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="block">
                  <span className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-stone">
                    <span>Width on wall</span>
                    <span className="normal-case tracking-normal text-graphite">{width}% of the wall</span>
                  </span>
                  <input
                    type="range"
                    min={12}
                    max={70}
                    value={width}
                    onChange={(event) => setWidth(Number(event.target.value))}
                    className="w-full accent-brass"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-stone">
                    <span>Hanging height</span>
                    <span className="normal-case tracking-normal text-graphite">{height}% up the wall</span>
                  </span>
                  <input
                    type="range"
                    min={20}
                    max={70}
                    value={height}
                    onChange={(event) => setHeight(Number(event.target.value))}
                    className="w-full accent-brass"
                  />
                </label>
                <p className="text-[11px] leading-relaxed text-stone">
                  {dimensions
                    ? `This piece measures ${dimensions}. The preview shows its share of a rendered wall, drawn to the proportions of the photograph on file.`
                    : 'No dimensions are on file for this piece, so the preview shows proportion only.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
