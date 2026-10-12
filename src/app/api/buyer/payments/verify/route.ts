import { forward } from '@/lib/proxy';

/** The browser posts Razorpay's own ids here; the HMAC check happens on the backend. */
export const POST = (request: Request) => forward(request, '/buyer/payments/verify');
