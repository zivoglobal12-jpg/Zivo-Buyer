import { cookies } from 'next/headers';
import { apiUrl, getBuyerCookieName } from './config';

/**
 * The buyer JWT lives in an httpOnly cookie so server components can read it.
 * localStorage would make /profile, /cart and /orders impossible to render
 * server-side and leakable through any XSS on the page.
 */

const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export async function setBuyerToken(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(getBuyerCookieName(), token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearBuyerToken(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(getBuyerCookieName());
}

export interface AuthExchange {
  status: number;
  ok: boolean;
  message: string;
  buyer?: Record<string, unknown>;
}

/**
 * Calls the backend auth endpoint, stores the token on success, and returns a
 * shape the browser can have — the token itself is deliberately stripped.
 */
export async function exchangeForToken(
  endpoint: '/buyer-auth/login' | '/buyer-auth/register',
  body: unknown
): Promise<AuthExchange> {
  let response: Response;
  try {
    response = await fetch(apiUrl(endpoint), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
  } catch {
    return { status: 503, ok: false, message: 'The storefront API is unreachable. Please try again.' };
  }

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; message?: string; data?: Record<string, unknown> }
    | null;

  const token = typeof payload?.data?.token === 'string' ? payload.data.token : null;

  if (!response.ok || payload?.success !== true || !token) {
    return {
      status: response.ok ? 502 : response.status,
      ok: false,
      message: payload?.message || 'Something went wrong. Please try again.',
    };
  }

  await setBuyerToken(token);
  const buyer = { ...payload.data };
  delete buyer.token;
  return { status: response.status, ok: true, message: payload.message ?? '', buyer };
}
