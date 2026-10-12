import { forward } from '@/lib/proxy';

export function POST(request: Request) {
  return forward(request, '/site/newsletter');
}
