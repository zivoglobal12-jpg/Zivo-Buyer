import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  AddressBlock,
  InvoiceLink,
  OrderItems,
  OrderMeta,
  OrderStatusTag,
  OrderTimeline,
} from '@/components/commerce/OrderBlocks';
import { OrderTotals } from '@/components/commerce/OrderTotals';
import { CancelOrderButton, PayAgainButton, RequestReturnForm } from '@/components/account/OrderActions';
import { findOrder } from '@/lib/commerce';
import { requireBuyer } from '@/lib/session';
import { formatDateTime, formatDate } from '@/lib/format';
import { PAGE_CAPTION, PAGE_HEADER, PAGE_TITLE, TEXT_LINK } from '@/lib/ui';

export const metadata = { title: 'Order details' };

const NO_INVOICE = ['pending_payment', 'payment_failed', 'cancelled'];

const PANEL = 'border border-line bg-paper p-6';
const PANEL_TITLE = 'eyebrow border-b border-line pb-3 text-[10px] text-stone';

interface OrderDetailProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailPage({ params }: OrderDetailProps) {
  const { id } = await params;
  await requireBuyer(`/profile/orders/${id}`);

  const order = await findOrder(id);
  if (!order) notFound();

  const invoiceReady = !NO_INVOICE.includes(order.status);

  return (
    <div className="flex flex-col gap-10">
      <header className={PAGE_HEADER}>
        <nav aria-label="Breadcrumb" className="eyebrow mb-3 flex flex-wrap items-center gap-2 text-[9px] text-stone">
          <Link href="/profile" className="transition-colors hover:text-ink">
            Account
          </Link>
          <span aria-hidden>/</span>
          <Link href="/profile/orders" className="transition-colors hover:text-ink">
            Orders
          </Link>
          <span aria-hidden>/</span>
          <span className="text-ink">{order.orderNumber}</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className={PAGE_TITLE}>{order.orderNumber}</h1>
            <p className={PAGE_CAPTION}>Placed {formatDate(order.createdAt)}</p>
          </div>
          <OrderStatusTag status={order.status} />
        </div>
      </header>

      {order.canPay && (
        <section className="flex flex-col gap-4 border border-brass-light bg-parchment p-6">
          <div>
            <h2 className="eyebrow text-brass-dark">Complete the payment</h2>
            <p className="mt-2 text-sm leading-relaxed text-brass-dark">
              This order is unpaid, so the artworks are held rather than sold.
              {order.expiresAt ? ` The hold ends on ${formatDateTime(order.expiresAt)}.` : ''} Pay now, or cancel to put
              them straight back on sale.
            </p>
          </div>
          <div className="max-w-sm">
            <PayAgainButton order={order} />
          </div>
        </section>
      )}

      {order.status === 'payment_failed' && (
        <section className="border border-wine/40 bg-parchment p-6">
          <h2 className="eyebrow text-wine">Payment did not go through</h2>
          <p className="mt-2 text-sm leading-relaxed text-wine">
            {order.timeline.find((entry) => entry.status === 'payment_failed')?.note ?? 'The gateway reported a failure.'}{' '}
            The artworks have been released back to the gallery — add them to your cart again whenever you want to try
            another payment.
          </p>
        </section>
      )}

      {order.status === 'cancelled' && (
        <section className="border border-line bg-parchment p-6">
          <h2 className="eyebrow text-stone">Order cancelled</h2>
          <p className="mt-2 text-sm leading-relaxed text-graphite">
            {order.cancelReason || 'Cancelled by you.'} The artworks are back on sale.
          </p>
        </section>
      )}

      {(order.status === 'return_requested' || order.refund.status === 'requested') && (
        <section className="border border-brass-light bg-parchment p-6">
          <h2 className="eyebrow text-brass-dark">Return under review</h2>
          <p className="mt-2 text-sm leading-relaxed text-brass-dark">
            {order.returnReason}
            <br />
            Our team is reviewing this request and will email you the collection arrangements.
          </p>
        </section>
      )}

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className={PANEL}>
          <h2 className={PANEL_TITLE}>Artworks</h2>
          <div className="mt-2">
            <OrderItems items={order.items} />
          </div>

          {order.buyerNotes && (
            <div className="mt-5 border-t border-line pt-4">
              <p className="eyebrow mb-1 text-[9px] text-stone">Your note to the gallery</p>
              <p className="text-sm leading-relaxed text-graphite">{order.buyerNotes}</p>
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-5 border border-line bg-parchment p-6">
          <h2 className={PANEL_TITLE}>Totals</h2>
          <OrderTotals amounts={order.amounts} />
          {order.payment.gatewayPaymentId && (
            <p className="break-all text-[11px] leading-relaxed text-stone">
              Razorpay payment reference
              <br />
              <span className="text-graphite">{order.payment.gatewayPaymentId}</span>
            </p>
          )}
        </aside>
      </section>

      <section className="grid grid-cols-1 gap-8 border-t border-line pt-8 sm:grid-cols-2">
        <AddressBlock title="Delivering to" address={order.shippingAddress} />
        <OrderMeta order={order} />
      </section>

      {order.timeline.length > 0 && (
        <section className="border-t border-line pt-8">
          <h2 className="eyebrow mb-5 text-[10px] text-stone">Order history</h2>
          <OrderTimeline timeline={order.timeline} />
        </section>
      )}

      <section className="flex flex-col gap-6 border-t border-line pt-8">
        <h2 className="eyebrow text-[10px] text-stone">What you can do</h2>

        <div className="flex flex-wrap items-start gap-4">
          {invoiceReady && <InvoiceLink orderId={order.id} />}
          {order.canCancel && <CancelOrderButton orderId={order.id} orderNumber={order.orderNumber} />}
        </div>

        {order.canReturn ? (
          <div className="max-w-xl">
            <RequestReturnForm orderId={order.id} orderNumber={order.orderNumber} />
          </div>
        ) : (
          ['delivered', 'completed'].includes(order.status) && (
            <p className="text-xs leading-relaxed text-stone">
              The 14-day return window on this order has closed, so a return can no longer be raised automatically. Contact
              HandiMade if the piece needs to be discussed.
            </p>
          )
        )}

        <Link href="/contact" className={TEXT_LINK}>
          Ask a question about this order
        </Link>
      </section>
    </div>
  );
}
