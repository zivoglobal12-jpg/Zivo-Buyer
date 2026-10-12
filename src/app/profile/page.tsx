import Link from 'next/link';
import { ArtworkImage } from '@/components/ArtworkImage';
import { OrderItems, OrderStatusTag } from '@/components/commerce/OrderBlocks';
import { getWishlist, listOrders } from '@/lib/commerce';
import { requireBuyer } from '@/lib/session';
import { formatDate, formatPrice } from '@/lib/format';
import { NOTICE, PAGE_CAPTION, PAGE_HEADER, PAGE_TITLE, PRIMARY, SECTION_TITLE, TEXT_LINK } from '@/lib/ui';

export const metadata = { title: 'My account' };

export default async function AccountOverviewPage() {
  const buyer = await requireBuyer('/profile');
  const [orders, saved] = await Promise.all([listOrders(undefined, 1), getWishlist()]);

  const recent = orders.items.slice(0, 3);
  const awaitingPayment = recent.filter((order) => order.canPay);
  const firstName = buyer.name.split(' ')[0] || buyer.name;

  return (
    <div className="flex flex-col gap-10">
      <header className={PAGE_HEADER}>
        <p className="eyebrow text-brass">Your account</p>
        <h1 className={`mt-4 ${PAGE_TITLE}`}>Hello, {firstName}</h1>
        <p className={PAGE_CAPTION}>
          Collector since {formatDate(buyer.createdAt)} · {buyer.email}
        </p>
      </header>

      <section className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3">
        <Stat label="Saved artworks" value={buyer.savedCount} href="/profile/wishlist" />
        <Stat label="In your cart" value={buyer.cartCount} href="/cart" />
        <Stat label="Orders" value={orders.total} href="/profile/orders" />
      </section>

      {awaitingPayment.length > 0 && (
        <section className="border border-brass-light bg-parchment p-5">
          <h2 className="eyebrow mb-2 text-[10px] text-brass-dark">Payment still open</h2>
          <p className="text-sm leading-relaxed text-brass-dark">
            {awaitingPayment.length === 1
              ? `Order ${awaitingPayment[0].orderNumber} is waiting for payment. The artworks are held for you until the payment window closes.`
              : `${awaitingPayment.length} orders are waiting for payment. The artworks in them are held for you until each payment window closes.`}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {awaitingPayment.map((order) => (
              <Link key={order.id} href={`/profile/orders/${order.id}`} className={PRIMARY}>
                Pay {order.orderNumber}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-2 flex items-baseline justify-between border-b border-line pb-3">
          <h2 className={SECTION_TITLE}>Recent orders</h2>
          <Link href="/profile/orders" className={TEXT_LINK}>
            All orders
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className={`${NOTICE} mt-4`}>
            <p className="text-sm leading-relaxed text-graphite">You have not bought anything yet.</p>
            <Link href="/discover" className={`${PRIMARY} mt-6 inline-block`}>
              Browse artworks
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {recent.map((order) => (
              <li key={order.id} className="py-5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                  <Link href={`/profile/orders/${order.id}`} className="text-sm uppercase tracking-[0.18em] text-ink">
                    {order.orderNumber}
                  </Link>
                  <div className="flex items-center gap-3">
                    <span className="text-sm tabular-nums text-ink">{formatPrice(order.amounts.totalUsd)}</span>
                    <OrderStatusTag status={order.status} />
                  </div>
                </div>
                <OrderItems items={order.items} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {saved.length > 0 && (
        <section>
          <div className="mb-4 flex items-baseline justify-between border-b border-line pb-3">
            <h2 className={SECTION_TITLE}>Recently saved</h2>
            <Link href="/profile/wishlist" className={TEXT_LINK}>
              Saved artworks
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {saved.slice(0, 4).map((artwork) => (
              <li key={artwork._id}>
                <Link href={`/product/${artwork._id}`} className="group block">
                  <span className="relative block aspect-[4/5] overflow-hidden border border-line bg-parchment transition-colors group-hover:border-ink">
                    <ArtworkImage
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-contain"
                    />
                  </span>
                  <span className="mt-2 block font-serif text-[15px] leading-snug text-ink group-hover:text-brass-dark">
                    {artwork.title}
                  </span>
                  <span className="block text-xs text-stone">{formatPrice(artwork.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="flex flex-col bg-paper px-5 py-4 transition-colors hover:bg-parchment">
      <p className="eyebrow text-[9px] text-stone">{label}</p>
      <p className="mt-2 font-serif text-[30px] leading-none tabular-nums text-ink">{value}</p>
    </Link>
  );
}
