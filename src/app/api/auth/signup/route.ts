import { exchangeForToken } from '@/lib/auth-token';

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    name?: string;
    email?: string;
    password?: string;
    phone?: string;
  } | null;

  if (!body?.name || !body?.email || !body?.password) {
    return Response.json(
      { success: false, message: 'Name, email and password are required' },
      { status: 400 }
    );
  }

  const result = await exchangeForToken('/buyer-auth/register', {
    name: body.name,
    email: body.email,
    password: body.password,
    phone: body.phone,
  });

  if (!result.ok) {
    return Response.json({ success: false, message: result.message }, { status: result.status });
  }
  return Response.json({ success: true, data: result.buyer }, { status: result.status });
}
