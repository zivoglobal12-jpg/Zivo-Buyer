import { forward } from '@/lib/proxy';

export const GET = (request: Request) => forward(request, '/buyer/addresses');
export const POST = (request: Request) => forward(request, '/buyer/addresses');
