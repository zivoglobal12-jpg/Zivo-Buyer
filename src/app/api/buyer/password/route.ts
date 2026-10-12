import { forward } from '@/lib/proxy';

export const PUT = (request: Request) => forward(request, '/buyer/password');
