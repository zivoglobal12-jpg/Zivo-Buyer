import { forward } from '@/lib/proxy';

export const GET = (request: Request) => forward(request, '/buyer/offers', { query: ['status', 'page', 'limit'] });
export const POST = (request: Request) => forward(request, '/buyer/offers');
