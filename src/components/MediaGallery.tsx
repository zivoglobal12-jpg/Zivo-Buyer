"use client";

import { useState } from 'react';
import Image from 'next/image';
import { Maximize, Play, X } from 'lucide-react';
import { ArtworkImage } from './ArtworkImage';
import { isUsableImage } from '@/lib/media';

interface MediaGalleryProps {
  title: string;
  imageUrl: string;
  additionalImages?: string[];
  videoUrl?: string;
  videos?: Array<{ url: string; title?: string }>;
}

export function MediaGallery({ title, imageUrl, additionalImages = [], videoUrl, videos = [] }: MediaGalleryProps) {
  const mediaItems: Array<{ type: 'image' | 'video'; url: string; thumbnail?: string }> = [];

  if (isUsableImage(imageUrl)) mediaItems.push({ type: 'image', url: imageUrl });

  additionalImages.forEach((img) => {
    if (isUsableImage(img)) mediaItems.push({ type: 'image', url: img });
  });

  if (videoUrl) {
    mediaItems.push({ type: 'video', url: videoUrl });
  }

  videos.forEach(v => {
    if (v && v.url) {
      mediaItems.push({ type: 'video', url: v.url });
    }
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const activeMedia = mediaItems[activeIndex];

  return (
    <div className="space-y-4">
      {/* Main Display */}
      <div className="group relative aspect-[4/5] w-full bg-parchment">
        <div className="relative h-full w-full overflow-hidden">
          {activeMedia?.type === 'image' ? (
            <ArtworkImage
              src={activeMedia.url}
              alt={title}
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
              onClick={() => setIsZoomed(true)}
              className="object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02] cursor-pointer drop-shadow-md"
            />
          ) : activeMedia?.type === 'video' ? (
            <video
              src={activeMedia.url}
              controls
              autoPlay
              muted
              loop
              className="w-full h-full object-contain cursor-pointer drop-shadow-md"
            />
          ) : (
            <ArtworkImage src="" alt={title} sizes="(max-width: 1024px) 100vw, 50vw" />
          )}

          {activeMedia?.type === 'image' && (
            <div className="absolute bottom-4 right-4 z-10 opacity-100 transition-opacity duration-300 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
              <button
                type="button"
                onClick={() => setIsZoomed(true)}
                aria-label="Zoom artwork image"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-paper/95 text-ink backdrop-blur transition-colors hover:border-ink"
              >
                <Maximize className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Zoom Modal */}
      {isZoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-noir/92 p-4 backdrop-blur-sm"
          onClick={() => setIsZoomed(false)}
        >
          <button
            type="button"
            aria-label="Close zoomed image"
            className="absolute right-5 top-5 z-50 p-2 text-paper/80 transition-colors hover:text-paper"
            onClick={() => setIsZoomed(false)}
          >
            <X className="h-7 w-7" />
          </button>

          <div className="relative w-full max-w-6xl h-full max-h-[90vh] mx-4" onClick={(e) => e.stopPropagation()}>
            {activeMedia?.type === 'image' ? (
              <Image
                src={activeMedia.url}
                alt={title}
                fill
                className="object-contain"
                sizes="100vw"
              />
            ) : (
              <video
                src={activeMedia?.url}
                controls
                autoPlay
                className="w-full h-full object-contain"
              />
            )}
          </div>
        </div>
      )}

      {/* Thumbnails */}
      {mediaItems.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2 pt-1">
          {mediaItems.map((item, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show image ${index + 1} of ${mediaItems.length}`}
              aria-current={activeIndex === index}
              className={`relative h-20 w-20 flex-shrink-0 overflow-hidden border transition-all duration-300 md:h-24 md:w-24 ${
                activeIndex === index
                  ? 'border-ink opacity-100'
                  : 'border-line opacity-60 hover:border-line-strong hover:opacity-100'
              }`}
            >
              {item.type === 'image' ? (
                <Image
                  src={item.url}
                  alt={`${title} thumbnail ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              ) : (
                <div className="relative w-full h-full">
                  {item.thumbnail || (item.url.includes('cloudinary') && item.url.match(/\.(mp4|mov|avi|wmv)$/i)) ? (
                    <Image
                      src={item.thumbnail || item.url.replace(/\.(mp4|mov|avi|wmv)$/i, '.jpg')}
                      alt={`Video thumbnail ${index + 1}`}
                      fill
                      className="object-cover opacity-70"
                      sizes="80px"
                    />
                  ) : (
                    <video
                      src={`${item.url}#t=0.1`}
                      className="w-full h-full object-cover opacity-70"
                      preload="metadata"
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="rounded-full bg-noir/60 p-1">
                      <Play className="h-5 w-5 text-paper" />
                    </div>
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
