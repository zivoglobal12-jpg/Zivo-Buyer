import { forward } from '@/lib/proxy';

/** Emails the 6-digit code that has to be entered to finish creating an account. */
export function POST(request: Request) {
  return forward(request, '/buyer-auth/register/send-code');
}
