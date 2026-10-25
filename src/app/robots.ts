import type { MetadataRoute } from 'next';
import { getAppUrl } from '@/lib/config';

/** Public pages are crawlable; account, cart, checkout and API routes are not. */
export default function robots(): MetadataRoute.Robots {
  const base = getAppUrl().replace(/\/$/, '');
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/profile', '/cart', '/checkout', '/login', '/signup', '/forgot-password'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
