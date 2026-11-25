import Image from 'next/image';

/** The HandiMade logo (mark + wordmark). `height` sets the rendered size in px. */
export function BrandLogo({ height = 44, priority = false, className = '' }: { height?: number; priority?: boolean; className?: string }) {
  // Source artwork is 310 x 229.
  const width = Math.round((height * 310) / 229);
  return (
    <Image
      src="/handimade-logo.png"
      alt="HandiMade"
      width={width}
      height={height}
      priority={priority}
      className={`h-auto object-contain ${className}`}
      style={{ width, height }}
    />
  );
}
