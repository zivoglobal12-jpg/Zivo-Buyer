import type { Envelope } from './types';

/**
 * Browser-side calls go to this app's /api/* route handlers, which attach the
 * httpOnly cookie as a Bearer token before reaching the backend.
 */

export class ClientApiError extends Error {
  readonly status: number;
  readonly configurationError: boolean;

  constructor(message: string, status: number, configurationError = false) {
    super(message);
    this.name = 'ClientApiError';
    this.status = status;
    this.configurationError = configurationError;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | undefined | null>;
}

function withQuery(path: string, query?: RequestOptions['query']): string {
  if (!query) return path;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const serialized = search.toString();
  return serialized ? `${path}${path.includes('?') ? '&' : '?'}${serialized}` : path;
}

/** Returns the whole envelope, for endpoints that put useful siblings next to data. */
export async function clientEnvelope<T>(
  path: string,
  options: RequestOptions = {}
): Promise<Envelope<T>> {
  const { method = 'GET', body, query } = options;

  let response: Response;
  try {
    response = await fetch(withQuery(path, query), {
      method,
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
    });
  } catch {
    throw new ClientApiError('You appear to be offline. Please check your connection.', 0);
  }

  const payload = (await response.json().catch(() => null)) as Envelope<T> | null;

  if (!response.ok || payload?.success === false) {
    throw new ClientApiError(
      payload?.message || `Request failed (${response.status})`,
      response.status,
      payload?.configurationError === true
    );
  }
  return payload ?? { success: true };
}

export async function clientFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const payload = await clientEnvelope<T>(path, options);
  if (payload.data === undefined) {
    throw new ClientApiError(`No data returned from ${path}`, 502);
  }
  return payload.data;
}

/**
 * One message per failure kind, so an operator misconfiguration never reads to
 * the buyer as their own mistake.
 */
export function describeClientError(error: unknown): string {
  if (error instanceof ClientApiError) {
    return error.configurationError
      ? 'The store is not configured to take payments yet. Please try again shortly.'
      : error.message;
  }
  return error instanceof Error && error.message
    ? error.message
    : 'Something went wrong. Please try again.';
}
