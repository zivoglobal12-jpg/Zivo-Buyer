/**
 * Image URL sanity shared by server and client components: a saved string is
 * not the same as a usable URL, and legacy rows contain junk like "undefined".
 */
export function isUsableImage(url?: string | null): url is string {
  if (!url) return false;
  const value = url.trim();
  if (value === '' || value === 'undefined' || value === 'null') return false;
  return value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/');
}
