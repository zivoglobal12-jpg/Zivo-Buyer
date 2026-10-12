import { cookies } from 'next/headers';
import { apiUrl, getBuyerCookieName } from './config';

/**
 * Shared implementation for the /api/buyer/* route handlers.
 *
 * Each handler passes a literal upstream path, so this stays a set of typed
 * forwarding rules rather than a catch-all proxy that would forward whatever
 * URL a browser asks for. Callers must encode dynamic segments.
 */

const BODYLESS = new Set(['GET', 'HEAD']);

export interface ForwardOptions {
  /** Query keys copied from the incoming request; anything else is dropped. */
  query?: string[];
}

export async function forward(
  request: Request,
  path: string,
  options: ForwardOptions = {}
): Promise<Response> {
  const method = request.method.toUpperCase();
  const target = new URL(apiUrl(path));

  if (options.query?.length) {
    const incoming = new URL(request.url).searchParams;
    for (const key of options.query) {
      const value = incoming.get(key);
      if (value !== null) target.searchParams.set(key, value);
    }
  }

  const headers = new Headers({ Accept: 'application/json' });
  const token = (await cookies()).get(getBuyerCookieName())?.value;
  // The backend keeps its existing Bearer contract, so sell-app and the
  // reviewer app are untouched by the buyer app moving to cookies.
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let upstream: Response;
  // Express only parses a body it recognises, and in Express 5 an unrecognised
  // body leaves req.body undefined, so the content type has to travel with it.
  const body = BODYLESS.has(method) ? undefined : await request.text();
  if (body) {
    headers.set('Content-Type', request.headers.get('content-type') || 'application/json');
  }

  try {
    upstream = await fetch(target.toString(), {
      method,
      headers,
      body: body || undefined,
      cache: 'no-store',
    });
  } catch {
    return Response.json(
      { success: false, message: 'The storefront API is unreachable. Please try again.' },
      { status: 503 }
    );
  }

  // An expired cookie otherwise surfaces as the backend's raw guard message.
  if (upstream.status === 401 && !token) {
    return Response.json(
      { success: false, message: 'Your session has ended. Please sign in again.' },
      { status: 401 }
    );
  }

  const contentType = upstream.headers.get('content-type') ?? 'application/json';
  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: { 'content-type': contentType, 'cache-control': 'no-store' },
  });
}

/** Builds an upstream path segment that must not leak slashes or query marks. */
export function segment(value: string): string {
  return encodeURIComponent(value);
}
