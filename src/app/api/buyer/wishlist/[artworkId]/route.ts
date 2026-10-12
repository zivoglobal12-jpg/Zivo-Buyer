import { forward, segment } from '@/lib/proxy';

type Context = { params: Promise<{ artworkId: string }> };

export async function DELETE(request: Request, ctx: Context) {
  const { artworkId } = await ctx.params;
  return forward(request, `/buyer/wishlist/${segment(artworkId)}`);
}
