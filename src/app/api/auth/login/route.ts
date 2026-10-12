import { exchangeForToken } from '@/lib/auth-token';

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;
  if (!body?.email || !body?.password) {
    return Response.json({ success: false, message: 'Email and password are required' }, { status: 400 });
  }

  const result = await exchangeForToken('/buyer-auth/login', {
    email: body.email,
    password: body.password,
  });

  if (!result.ok) {
    return Response.json({ success: false, message: result.message }, { status: result.status });
  }
  return Response.json({ success: true, data: result.buyer });
}
