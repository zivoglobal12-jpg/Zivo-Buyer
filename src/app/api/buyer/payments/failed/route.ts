import { forward } from '@/lib/proxy';

export const POST = (request: Request) => forward(request, '/buyer/payments/failed');
