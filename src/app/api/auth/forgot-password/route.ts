import { forward } from '@/lib/proxy';

/** Emails a 6-digit password reset code (same reply whether or not the account exists). */
export function POST(request: Request) {
  return forward(request, '/buyer-auth/forgot-password');
}
