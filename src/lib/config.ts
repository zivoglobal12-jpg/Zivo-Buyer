/**
 * Server-only runtime configuration for the buyer app.
 * Never import this from a client component: it throws when a variable is
 * missing, and a missing variable must fail the request, not the browser bundle.
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable ${name}`);
  }
  return value.replace(/\/+$/, '');
}

export function getApiBaseUrl(): string {
  return required('API_BASE_URL');
}

export function getAppUrl(): string {
  return required('APP_URL');
}

export function getBuyerCookieName(): string {
  return process.env.BUYER_COOKIE_NAME?.trim() || 'kalivo_buyer';
}

/** Joins the API base with a path that must start with "/". */
export function apiUrl(path: string): string {
  const suffix = path.startsWith('/') ? path : `/${path}`;
  return `${getApiBaseUrl()}${suffix}`;
}
