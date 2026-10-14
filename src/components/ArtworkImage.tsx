'use client';

import Image from 'next/image';
import { useState } from 'react';
import { isUsableImage } from '@/lib/media';

interface ArtworkImageProps {
  src?: string | null;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  onClick?: () => void;
  /** Reports the photo's intrinsic size, for frames that follow the artwork's shape. */
  onNaturalSize?: (width: number, height: number) => void;
}

/**
 * Renders the artwork photo, or a neutral empty frame when the record has no
 * usable image, so a missing upload degrades to a gap rather than a broken icon.
 * A URL that is well-formed but no longer resolves (legacy test data, a deleted
 * CDN object) falls back to the same frame instead of a broken image.
 */
export function ArtworkImage({ src, alt, sizes, className, priority, onClick, onNaturalSize }: ArtworkImageProps) {
  const [failed, setFailed] = useState(false);

  if (!isUsableImage(src) || failed) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-parchment">
        <span className="eyebrow text-[10px] text-stone">No image</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className={className}
      onClick={onClick}
      onError={() => setFailed(true)}
      onLoad={(event) => {
        const { naturalWidth, naturalHeight } = event.currentTarget;
        if (onNaturalSize && naturalWidth && naturalHeight) onNaturalSize(naturalWidth, naturalHeight);
      }}
    />
  );
}
