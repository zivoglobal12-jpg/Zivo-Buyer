import { forward, segment } from '@/lib/proxy';

type Context = { params: Promise<{ id: string }> };

/** Returns print-ready HTML rather than JSON, so the body is passed through verbatim. */
export async function GET(request: Request, ctx: Context) {
  const { id } = await ctx.params;
  return forward(request, `/buyer/orders/${segment(id)}/invoice`);
}
