import { forward } from '@/lib/proxy';

/** Checks the emailed code and saves the new password. */
export function POST(request: Request) {
  return forward(request, '/buyer-auth/reset-password');
}
