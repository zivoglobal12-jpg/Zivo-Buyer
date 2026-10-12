import { forward } from '@/lib/proxy';

export const GET = (request: Request) => forward(request, '/buyer/cart');
export const POST = (request: Request) => forward(request, '/buyer/cart');
export const DELETE = (request: Request) => forward(request, '/buyer/cart');
