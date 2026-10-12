import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ApiError, apiData } from './server-api';
import { getBuyerCookieName } from './config';
import type { BuyerProfile } from './types';

/**
 * The signed-in buyer for the current request, or null.
 *
 * `cache` collapses layout + page + nested components into one upstream call
 * per render, and the cookie short-circuit means an anonymous visitor never
 * pays for a round trip to the profile endpoint.
 */
export const getBuyerSafe = cache(async (): Promise<BuyerProfile | null> => {
  const token = (await cookies()).get(getBuyerCookieName())?.value;
  if (!token) return null;

  try {
    return await apiData<BuyerProfile>('/buyer/profile', { auth: 'optional' });
  } catch (error) {
    // A stale or forged cookie is simply "not signed in"; anything else is a
    // real outage and must surface as an error rather than a silent sign-out.
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) return null;
    throw error;
  }
});

/**
 * Guards a page for buyers. Used instead of a proxy/middleware file so the
 * requirement is visible at the top of each protected route.
 */
export async function requireBuyer(next?: string): Promise<BuyerProfile> {
  const buyer = await getBuyerSafe();
  if (!buyer) {
    redirect(next ? `/login?next=${encodeURIComponent(next)}` : '/login');
  }
  return buyer;
}
