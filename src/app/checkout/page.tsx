import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CheckoutForm, type CheckoutLine } from '@/components/checkout/CheckoutForm';
import { findOffer, getCartState } from '@/lib/commerce';
import { requireBuyer } from '@/lib/session';
import { formatPrice, titleCase } from '@/lib/format';
import type { Amounts, BuyerProfile } from '@/lib/types';

export const metadata = { title: 'Checkout' };

interface CheckoutPageProps {
  searchParams: Promise<{ offer?: string; coupon?: string }>;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const { offer: offerId, coupon } = await searchParams;
  const buyer = await requireBuyer(offerId ? `/checkout?offer=${encodeURIComponent(offerId)}` : '/checkout');

  // Two ways in: the cart, or an accepted offer that priced a single piece below
  // its asking figure. They are deliberately separate flows because an offer
  // purchase must never sweep up the rest of the cart.
  if (offerId) {
    const offer = await findOffer(offerId);

    if (!offer || !offer.artwork) {
      return <Blocked message="We could not find that offer on your account." />;
    }
    if (offer.orderId) {
      redirect(`/profile/orders/${offer.orderId}`);
    }
    if (!offer.canPurchase) {
      return (
        <Blocked
          message={`This offer is ${titleCase(offer.status)}, so there is nothing to pay for yet. An admin has to accept it, or you have to accept their counter-offer, before checkout opens.`}
        />
      );
    }

    const priceUsd = Number(offer.acceptedPriceUsd ?? offer.amountUsd);
    const askingUsd = Number(offer.askingPriceUsd);
    const line: CheckoutLine = {
      artworkId: offer.artworkId,
      title: offer.artwork.title,
      artistName: offer.artwork.artistName,
      priceUsd,
      listPriceUsd: askingUsd,
      note: `Agreed through your offer of ${formatPrice(offer.amountUsd)}`,
    };
    const amounts: Amounts = {
      subtotalUsd: askingUsd,
      discountUsd: round(Math.max(askingUsd - priceUsd, 0)),
      shippingUsd: 0,
      taxUsd: 0,
      totalUsd: priceUsd,
    };

    return <CheckoutShell buyer={buyer} lines={[line]} amounts={amounts} offerId={offer.id} />;
  }

  const cart = await getCartState(coupon);
  if (!cart.checkoutReady) redirect('/cart');
  // A code that stopped qualifying (a piece left the cart) goes back to the cart,
  // where the reason is shown next to the coupon field.
  if (coupon && !cart.coupon) redirect(`/cart?coupon=${encodeURIComponent(coupon)}`);

  const lines: CheckoutLine[] = cart.items
    .filter((item) => item.available)
    .map((item) => ({
      artworkId: item.artworkId,
      title: item.title,
      artistName: item.artistName,
      priceUsd: item.priceUsd,
    }));

  return <CheckoutShell buyer={buyer} lines={lines} amounts={cart.amounts} couponCode={cart.coupon?.code} />;
}

function CheckoutShell({
  buyer,
  lines,
  amounts,
  offerId,
  couponCode,
}: {
  buyer: BuyerProfile;
  lines: CheckoutLine[];
  amounts: Amounts;
  offerId?: string;
  couponCode?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-stone">
          <Link href="/cart" className="transition-colors hover:text-ink">Cart</Link>
          <span aria-hidden>/</span>
          <span className="text-graphite">Checkout</span>
        </nav>

        <header className="mb-10 border-b border-line pb-6">
          <p className="eyebrow text-brass">Checkout</p>
          <h1 className="mt-4 font-serif text-[34px] leading-[1.08] tracking-[-0.015em] text-ink sm:text-[40px]">
            {offerId ? 'Paying at your agreed price' : 'Where these pieces are going'}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-graphite">
            {offerId
              ? 'The artwork is already held for you until that window closes.'
              : 'Confirm the delivery address, then complete the payment. The artworks are held for 20 minutes from here.'}
          </p>
        </header>

        <CheckoutForm buyer={buyer} lines={lines} amounts={amounts} offerId={offerId} couponCode={couponCode} />
      </main>

      <Footer />
    </div>
  );
}

function Blocked({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl border border-line bg-parchment px-8 py-14 text-center">
          <p className="eyebrow text-brass">Checkout</p>
          <h1 className="mt-4 font-serif text-[26px] leading-tight text-ink">This offer is not payable yet</h1>
          <p className="mt-3 text-sm leading-relaxed text-graphite">{message}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/profile/offers"
              className="bg-ink px-8 py-3.5 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark"
            >
              My offers
            </Link>
            <Link
              href="/discover"
              className="border border-ink px-8 py-3.5 text-xs uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-paper"
            >
              Browse artworks
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
