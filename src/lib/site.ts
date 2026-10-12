import { cache } from 'react';
import { apiData, apiList } from './server-api';
import { isApiError } from './server-api';
import type { Article, SitePage } from './types';

/**
 * Server-side reads of the editorial/legal content the SELL admin authors.
 * A missing page returns null so the route can render the styled 404 instead
 * of an error boundary — an unpublished slug is indistinguishable from a
 * typo, and the backend already treats it that way.
 */

export async function getSitePages(): Promise<SitePage[]> {
  const { items } = await apiList<SitePage>('/site/pages');
  return items ?? [];
}

export const findSitePage = cache(async (slug: string): Promise<SitePage | null> => {
  try {
    return await apiData<SitePage>(`/site/pages/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  }
});

export interface ArticleListResult {
  items: Article[];
  total: number;
}

export async function getArticles(limit = 12): Promise<ArticleListResult> {
  const { items, pagination } = await apiList<Article>('/site/articles', { query: { limit } });
  return { items: items ?? [], total: pagination?.total ?? (items?.length ?? 0) };
}

export const findArticle = cache(async (slug: string): Promise<Article | null> => {
  try {
    return await apiData<Article>(`/site/articles/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  }
});

/** Plain-text article bodies only — the renderer never trusts stored markup. */
export function paragraphsOf(body: string): string[] {
  return body
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);
}
