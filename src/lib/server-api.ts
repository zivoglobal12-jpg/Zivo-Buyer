import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { apiUrl, getBuyerCookieName } from './config';
import type { Envelope } from './types';

/**
 * Server-only data access. Client components go through the route handlers in
 * src/app/api instead, because the buyer token lives in an httpOnly cookie that
 * must never reach the browser.
 */

export class ApiError extends Error {
  readonly status: number;
  readonly configurationError: boolean;

  constructor(message: string, status: number, configurationError = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.configurationError = configurationError;
  }
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiRequestOptions {
  method?: HttpMethod;
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  /**
   * `optional` sends the token when the buyer happens to be signed in and
   * anonymous otherwise; `required` fails fast so a page never renders a
   * signed-out view of a signed-in-only endpoint.
   */
  auth?: 'none' | 'optional' | 'required';
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 15000;

function withQuery(url: string, query?: ApiRequestOptions['query']): string {
  if (!query) return url;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const serialized = search.toString();
  return serialized ? `${url}?${serialized}` : url;
}

async function tokenFor(auth: 'none' | 'optional' | 'required'): Promise<string | null> {
  if (auth === 'none') return null;
  const value = (await cookies()).get(getBuyerCookieName())?.value ?? null;
  if (!value && auth === 'required') {
    throw new ApiError('Not signed in', 401);
  }
  return value;
}

/** Returns the full backend envelope so callers can read pagination alongside data. */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<Envelope<T>> {
  const { method = 'GET', query, body, auth = 'none', timeoutMs = DEFAULT_TIMEOUT_MS } = options;

  // A read against the storefront API is only meaningful for a live request.
  // Without this, pages that fetch data yet never touch cookies() themselves are
  // prerendered at build time, which makes the build depend on the API being
  // reachable and freezes a catalog snapshot into the output.
  await connection();

  const token = await tokenFor(auth);
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(withQuery(apiUrl(path), query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
      signal: controller.signal,
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === 'AbortError';
    throw new ApiError(
      timedOut
        ? 'The storefront API did not respond in time.'
        : 'The storefront API is unreachable.',
      503
    );
  } finally {
    clearTimeout(timer);
  }

  const payload = (await response.json().catch(() => null)) as Envelope<T> | null;

  if (!response.ok || payload?.success === false) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload?.configurationError === true
    );
  }

  return payload ?? { success: true };
}

/** Unwraps `data`, throwing when the backend reports a failure or omits it. */
export async function apiData<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const payload = await apiRequest<T>(path, options);
  if (payload.data === undefined) {
    throw new ApiError(`Expected data in the response from ${path}`, 502);
  }
  return payload.data;
}

export async function apiList<T>(path: string, options: ApiRequestOptions = {}) {
  const payload = await apiRequest<T[]>(path, options);
  return { items: payload.data ?? [], pagination: payload.pagination };
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Surfaced to the UI so an operator misconfiguration reads as one. */
export function describeApiError(error: unknown): string {
  if (isApiError(error)) {
    return error.configurationError
      ? 'The store is not configured to take payments yet. Please try again shortly.'
      : error.message;
  }
  return 'Something went wrong while loading. Please try again.';
}
