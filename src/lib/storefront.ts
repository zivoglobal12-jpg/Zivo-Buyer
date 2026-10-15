import { cache } from 'react';
import { apiData } from './server-api';
import type { StorefrontInfo } from './types';

/**
 * Coupons, offer-bar lines and all editable storefront copy, in one read.
 * `cache` makes the layout, footer and page share a single request per render,
 * and nothing is stored between requests, so an admin save shows on the next load.
 *
 * Null when the backend is unreachable: sections then render without their copy
 * rather than taking the whole page down.
 */
export const getStorefront = cache(async (): Promise<StorefrontInfo | null> => {
  try {
    return await apiData<StorefrontInfo>('/buyer/storefront');
  } catch (error) {
    console.error('[storefront] content unavailable:', error instanceof Error ? error.message : error);
    return null;
  }
});
