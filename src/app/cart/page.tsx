import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ArtworkImage } from '@/components/ArtworkImage';
import { CouponForm, RemoveLineButton } from '@/components/cart/CartActions';
import { OrderTotals } from '@/components/commerce/OrderTotals';
import { getCartState } from '@/lib/commerce';
import { isApiError } from '@/lib/server-api';
import { getBuyerSafe } from '@/lib/session';
import { formatPrice } from '@/lib/format';
import type { CartState } from '@/lib/types';

export const metadata = { title: 'Your Selection' };

const PRIMARY =
  'block w-full px-6 py-4 bg-ink text-center text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark';

export default async function CartPage({ searchParams }: { searchParams: Promise<{ coupon?: string }> }) {
  const { coupon: couponParam } = await searchParams;
  const buyer = await getBuyerSafe();

  let cart: CartState | null = null;
  if (buyer) {
    try {
      cart = await getCartState(couponParam);
    } catch (error) {
      // An expired cookie is a signed-out visitor, not a broken cart page.
      if (isApiError(error) && (error.status === 401 || error.status === 403)) {
        redirect(`/login?next=${encodeURIComponent('/cart')}`);
      }
      throw error;
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <header className="mb-10 border-b border-line pb-6">
          <p className="eyebrow text-brass">Your selection</p>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h1 className="font-serif text-[34px] leading-[1.08] tracking-[-0.015em] text-ink sm:text-[40px]">
              {cart && cart.count > 0 ? `${cart.count} ${cart.count === 1 ? 'piece' : 'pieces'} set aside` : 'Nothing set aside yet'}
            </h1>
            {cart && cart.count > 0 && (
              <p className="text-xs text-stone sm:pb-2">
                {cart.availableCount} of {cart.count} available
              </p>
            )}
          </div>
        </header>

        {!buyer ? (
          <SignedOut />
        ) : !cart || cart.count === 0 ? (
          <EmptyCart />
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
            <section className="divide-y divide-line border-y border-line">
              {cart.items.map((line) => (
                <article key={line.artworkId} className="flex gap-5 py-6">
                  <Link
                    href={`/product/${line.artworkId}`}
                    aria-label={line.title}
                    className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden border border-line bg-parchment transition-colors hover:border-ink sm:w-32"
                  >
                    <ArtworkImage
                      src={line.imageUrl}
                      alt={line.title}
                      sizes="(max-width: 640px) 96px, 128px"
                      className="object-contain"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="eyebrow text-[10px] text-stone">{line.category}</p>
                    <h2 className="font-serif text-[19px] leading-snug text-ink">
                      <Link href={`/product/${line.artworkId}`} className="transition-colors hover:text-brass-dark">
                        {line.title}
                      </Link>
                    </h2>
                    <Link
                      href={`/discover?artist=${encodeURIComponent(line.artistName)}`}
                      className="text-sm text-graphite transition-colors hover:text-ink"
                    >
                      {line.artistName}
                    </Link>
                    {(line.medium || line.dimensions) && (
                      <p className="mt-1 text-xs leading-relaxed text-stone">
                        {[line.medium, line.dimensions].filter(Boolean).join(' · ')}
                      </p>
                    )}

                    <div className="mt-auto flex items-end justify-between gap-4 pt-3">
                      <div>
                        <p className={`text-[17px] text-ink ${line.available ? '' : 'text-stone line-through'}`}>
                          {formatPrice(line.priceUsd)}
                        </p>
                        {!line.available && (
                          <p className="mt-1 text-[11px] leading-relaxed text-wine">{line.unavailableReason}</p>
                        )}
                      </div>
                      <RemoveLineButton artworkId={line.artworkId} title={line.title} />
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <aside>
              <div className="border border-line bg-parchment p-6 lg:sticky lg:top-28">
                <h2 className="eyebrow border-b border-line pb-4 text-[10px] text-stone">Order summary</h2>

                <div className="mt-5">
                  <CouponForm applied={cart.coupon} error={cart.couponError} />
                </div>

                <div className="mt-5">
                  <OrderTotals amounts={cart.amounts} couponCode={cart.coupon?.code} />
                </div>

                {cart.count > cart.availableCount && (
                  <p role="alert" className="mt-5 border-l-2 border-wine pl-3 text-[11px] leading-relaxed text-wine">
                    {cart.count - cart.availableCount} piece{cart.count - cart.availableCount === 1 ? '' : 's'} in your cart
                    {cart.count - cart.availableCount === 1 ? ' is' : 's are'} no longer available and{' '}
                    {cart.availableCount === 1 ? 'is' : 'are'} not included in the total.
                  </p>
                )}

                <div className="mt-7">
                  {cart.checkoutReady ? (
                    <Link
                      href={cart.coupon ? `/checkout?coupon=${encodeURIComponent(cart.coupon.code)}` : '/checkout'}
                      className={PRIMARY}
                    >
                      Proceed to checkout
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className={`${PRIMARY} cursor-not-allowed bg-mist text-paper hover:bg-mist`}
                    >
                      Nothing available to buy
                    </button>
                  )}
                </div>

                <p className="mt-5 text-[11px] leading-relaxed text-stone">
                  A cart does not reserve a piece. Each artwork is one-of-a-kind and is held for 20 minutes once you start
                  checkout.
                </p>

                <Link href="/discover" className="rule-link mt-4 inline-block text-xs text-graphite hover:text-ink">
                  Continue browsing
                </Link>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

function SignedOut() {
  return (
    <div className="mx-auto max-w-xl border border-line bg-parchment px-8 py-14 text-center">
      <h2 className="font-serif text-[24px] text-ink">Your cart lives with your account</h2>
      <p className="mt-3 text-sm leading-relaxed text-graphite">
        Sign in to see the pieces you have added. Saved artworks and saved addresses are on the same account.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/login?next=%2Fcart"
          className="bg-ink px-8 py-3.5 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark"
        >
          Sign in
        </Link>
        <Link
          href="/signup?next=%2Fcart"
          className="border border-ink px-8 py-3.5 text-xs uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          Create an account
        </Link>
      </div>
    </div>
  );
}

function EmptyCart() {
  return (
    <div className="mx-auto max-w-xl border border-line bg-parchment px-8 py-14 text-center">
      <h2 className="font-serif text-[24px] text-ink">Your selection is empty</h2>
      <p className="mt-3 text-sm leading-relaxed text-graphite">
        HandiMade sells original, one-of-a-kind works. When you find something, add it here and it will wait for you to start
        checkout.
      </p>
      <Link
        href="/discover"
        className="mt-8 inline-block bg-ink px-8 py-3.5 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark"
      >
        Browse artworks
      </Link>
    </div>
  );
}
