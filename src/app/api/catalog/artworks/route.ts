import { forward } from '@/lib/proxy';

const QUERY_KEYS = [
  'q', 'category', 'medium', 'year', 'artist', 'minPrice', 'maxPrice', 'sort', 'page', 'limit', 'since',
];

export function GET(request: Request) {
  return forward(request, '/buyer/artworks', { query: QUERY_KEYS });
}
