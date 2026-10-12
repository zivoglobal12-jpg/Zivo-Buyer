import { clearBuyerToken } from '@/lib/auth-token';

/**
 * The backend token is a stateless 30-day JWT and there is no revoke endpoint,
 * so signing out means dropping the cookie the browser sends with it.
 */
export async function POST() {
  await clearBuyerToken();
  return Response.json({ success: true, message: 'Signed out' });
}
