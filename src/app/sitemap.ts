import type { MetadataRoute } from 'next';
import { getAppUrl } from '@/lib/config';
import { getCatalogArtworks } from '@/lib/catalog';
import { DEFAULT_QUERY } from '@/lib/catalog-query';
import { getArticles, getSitePages } from '@/lib/site';

/** Rebuilt at most once an hour, so new listings reach search engines quickly. */
export const revalidate = 3600;

/**
 * Every public page: the fixed pages, each artwork on sale, each journal
 * article and each site page (FAQ, returns, privacy …). A failed read only
 * drops that group; the sitemap itself always answers.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getAppUrl().replace(/\/$/, '');
  const now = new Date();
  const fixed: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/discover`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/artists`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/editorial`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];

  const [artworks, articles, pages] = await Promise.allSettled([
    getCatalogArtworks({ ...DEFAULT_QUERY, limit: 500 }),
    getArticles(200),
    getSitePages(),
  ]);

  const artworkUrls: MetadataRoute.Sitemap =
    artworks.status === 'fulfilled'
      ? artworks.value.items.map((a) => ({
          url: `${base}/product/${a._id}`,
          lastModified: new Date(a.updatedAt || a.createdAt),
          changeFrequency: 'weekly',
          priority: 0.8,
          images: a.imageUrl ? [a.imageUrl] : undefined,
        }))
      : [];
  const articleUrls: MetadataRoute.Sitemap =
    articles.status === 'fulfilled'
      ? articles.value.items.map((a) => ({ url: `${base}/editorial/${a.slug}`, lastModified: new Date(a.updatedAt || now), priority: 0.5 }))
      : [];
  const pageUrls: MetadataRoute.Sitemap =
    pages.status === 'fulfilled'
      ? pages.value.map((p) => ({ url: `${base}/${p.slug}`, lastModified: new Date(p.updatedAt || now), priority: 0.4 }))
      : [];

  return [...fixed, ...artworkUrls, ...articleUrls, ...pageUrls];
}
