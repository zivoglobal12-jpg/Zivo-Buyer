import { forward } from '@/lib/proxy';

export const GET = (request: Request) =>
  forward(request, '/buyer/orders', { query: ['page', 'limit', 'status'] });
