import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a verification build write somewhere other than `.next`, which a
  // running dev server is already serving from.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      }
    ],
  },
};

export default nextConfig;
