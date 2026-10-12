import { forward } from '@/lib/proxy';

export const GET = (request: Request) => forward(request, '/buyer/wishlist');
export const POST = (request: Request) => forward(request, '/buyer/wishlist');
