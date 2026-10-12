import { forward } from '@/lib/proxy';

export const GET = (request: Request) => forward(request, '/buyer/profile');
export const PUT = (request: Request) => forward(request, '/buyer/profile');
