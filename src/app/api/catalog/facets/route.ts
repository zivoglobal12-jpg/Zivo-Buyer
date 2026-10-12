import { forward } from '@/lib/proxy';

export function GET(request: Request) {
  return forward(request, '/buyer/facets');
}
