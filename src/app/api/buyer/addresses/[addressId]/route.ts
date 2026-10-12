import { forward, segment } from '@/lib/proxy';

type Context = { params: Promise<{ addressId: string }> };

export async function PUT(request: Request, ctx: Context) {
  const { addressId } = await ctx.params;
  return forward(request, `/buyer/addresses/${segment(addressId)}`);
}

export async function DELETE(request: Request, ctx: Context) {
  const { addressId } = await ctx.params;
  return forward(request, `/buyer/addresses/${segment(addressId)}`);
}
