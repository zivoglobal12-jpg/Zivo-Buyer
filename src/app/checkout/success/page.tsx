import Link from 'next/link';
import { Check, Clock } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AddressBlock, InvoiceLink, OrderItems, OrderMeta } from '@/components/commerce/OrderBlocks';
import { OrderTotals } from '@/components/commerce/OrderTotals';
import { findOrder } from '@/lib/commerce';
import { requireBuyer } from '@/lib/session';

export const metadata = { title: 'Order confirmed' };

interface SuccessPageProps {
  searchParams: Promise<{ order?: string }>;
}

const PAID = ['confirmed', 'processing', 'packed', 'shipped', 'delivered', 'completed'];

const PANEL = 'border border-line bg-paper p-6';
const PANEL_TITLE = 'eyebrow border-b border-line pb-3 text-[10px] text-stone';
const TEXT_LINK = 'rule-link text-xs text-graphite transition-colors hover:text-ink';

export default async function CheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  const { order: orderId } = await searchParams;
  await requireBuyer('/profile/orders');

  const order = orderId ? await findOrder(orderId) : null;

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />

      <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {!order ? (
          <div className="mx-auto max-w-xl border border-line bg-parchment px-8 py-14 text-center">
            <h1 className="font-serif text-[26px] leading-tight text-ink">We could not open this order</h1>
            <p className="mt-3 text-sm leading-relaxed text-graphite">
              The link on this page points at an order that is not on your account. If you just paid, your purchase is safe
              — open your orders to see it, and contact HandiMade with the order number if it is missing.
            </p>
            <Link
              href="/profile/orders"
              className="mt-8 inline-block bg-ink px-8 py-3.5 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark"
            >
              My orders
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            <header className="border-b border-line pb-8 text-center">
              <span
                className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full border ${
                  PAID.includes(order.status) ? 'border-ink bg-ink text-paper' : 'border-brass-light text-brass-dark'
                }`}
                aria-hidden
              >
                {PAID.includes(order.status) ? (
                  <Check className="h-5 w-5" strokeWidth={1.5} />
                ) : (
                  <Clock className="h-5 w-5" strokeWidth={1.5} />
                )}
              </span>
              <p className="eyebrow mt-5 text-brass">Order {order.orderNumber}</p>
              <h1 className="mt-3 font-serif text-[32px] leading-[1.1] tracking-[-0.015em] text-ink sm:text-[40px]">
                {PAID.includes(order.status) ? 'Payment confirmed' : 'Payment received, confirming'}
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-graphite">
                {PAID.includes(order.status) ? (
                  <>
                    Thank you. Order <span className="text-ink">{order.orderNumber}</span> is with the gallery. A tracking
                    reference appears on your order as soon as{' '}
                    {order.items.length === 1 ? 'the artwork is' : 'the artworks are'} dispatched.
                  </>
                ) : (
                  <>
                    Razorpay told us the payment went through, but order{' '}
                    <span className="text-ink">{order.orderNumber}</span> still shows as{' '}
                    <span className="text-ink">{order.status.replace(/_/g, ' ')}</span>. The confirmation reaches us within a
                    minute; if it has not appeared by then, contact HandiMade with that order number.
                  </>
                )}
              </p>
            </header>

            <section className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
              <div className={PANEL}>
                <h2 className={PANEL_TITLE}>What you bought</h2>
                <OrderItems items={order.items} />
              </div>

              <aside className="border border-line bg-parchment p-6">
                <h2 className="eyebrow border-b border-line pb-3 text-[10px] text-stone">Paid</h2>
                <div className="mt-5">
                  <OrderTotals amounts={order.amounts} />
                </div>
                <p className="mt-4 text-[11px] leading-relaxed text-stone">
                  Razorpay settles this charge in rupees; the amount on your statement is listed with the totals above.
                </p>
              </aside>
            </section>

            <section className="grid grid-cols-1 gap-8 border-t border-line pt-8 sm:grid-cols-2">
              <AddressBlock title="Delivering to" address={order.shippingAddress} />
              <OrderMeta order={order} />
            </section>

            <div className="flex flex-wrap items-center gap-5 border-t border-line pt-8">
              {PAID.includes(order.status) && <InvoiceLink orderId={order.id} label="Download invoice" />}
              <Link href={`/profile/orders/${order.id}`} className={TEXT_LINK}>
                Track this order
              </Link>
              <Link href="/discover" className={TEXT_LINK}>
                Continue browsing
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
