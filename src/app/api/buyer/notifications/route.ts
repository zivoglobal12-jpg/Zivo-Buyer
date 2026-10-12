import { forward } from '@/lib/proxy';

export const GET = (request: Request) =>
  forward(request, '/buyer/notifications', { query: ['limit', 'unread'] });
