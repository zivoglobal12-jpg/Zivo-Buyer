import Link from 'next/link';
import { ArtworkImage } from '@/components/ArtworkImage';
import { ORDER_STATUS_LABELS } from '@/lib/commerce';
import { formatDate, formatDateTime, formatPrice, titleCase } from '@/lib/format';
import type { Address, Order, OrderItem, OrderStatus, OrderTimelineEntry } from '@/lib/types';

const TONE: Record<OrderStatus, string> = {
  pending_payment: 'border-brass-light bg-parchment text-brass-dark',
  payment_failed: 'border-wine/40 bg-parchment text-wine',
  confirmed: 'border-line-strong bg-paper text-graphite',
  processing: 'border-line-strong bg-paper text-graphite',
  packed: 'border-line-strong bg-paper text-graphite',
  shipped: 'border-ink bg-ink text-paper',
  delivered: 'border-ink bg-ink text-paper',
  completed: 'border-ink bg-ink text-paper',
  cancelled: 'border-line bg-parchment text-stone',
  return_requested: 'border-brass-light bg-parchment text-brass-dark',
  returned: 'border-line bg-parchment text-stone',
  refunded: 'border-line bg-parchment text-stone',
};

export function OrderStatusTag({ status }: { status: OrderStatus }) {
  return (
    <span className={`eyebrow inline-block border px-2.5 py-1 text-[9px] ${TONE[status] ?? 'border-line-strong text-ink'}`}>
      {ORDER_STATUS_LABELS[status] ?? titleCase(status)}
    </span>
  );
}

export function OrderItems({ items }: { items: OrderItem[] }) {
  return (
    <ul className="flex flex-col divide-y divide-line">
      {items.map((item) => (
        <li key={item.artworkId} className="flex gap-4 py-4">
          <Link
            href={`/product/${item.artworkId}`}
            aria-label={item.title}
            className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden border border-line bg-parchment transition-colors hover:border-ink"
          >
            <ArtworkImage src={item.imageUrl} alt={item.title} sizes="80px" className="object-contain" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="eyebrow text-[9px] text-stone">{item.category}</p>
            <h4 className="mt-1 font-serif text-[16px] leading-snug text-ink">
              <Link href={`/product/${item.artworkId}`} className="transition-colors hover:text-brass-dark">
                {item.title}
              </Link>
            </h4>
            <p className="mt-0.5 text-xs text-graphite">{item.artistName}</p>
            {(item.medium || item.dimensions || item.year) && (
              <p className="mt-1 text-[11px] text-stone">
                {[item.medium, item.dimensions, item.year ? String(item.year) : ''].filter(Boolean).join(' · ')}
              </p>
            )}
            {item.certificateNumber && (
              <p className="mt-0.5 text-[11px] text-stone">Certificate {item.certificateNumber}</p>
            )}
          </div>
          <p className="shrink-0 text-sm tabular-nums text-ink">{formatPrice(item.priceUsd)}</p>
        </li>
      ))}
    </ul>
  );
}

export function OrderTimeline({ timeline }: { timeline: OrderTimelineEntry[] }) {
  if (!timeline.length) return null;

  return (
    <ol className="flex flex-col gap-4">
      {[...timeline].reverse().map((entry, index) => (
        <li key={`${entry.status}-${entry.at}-${index}`} className="flex gap-4">
          <span
            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${index === 0 ? 'bg-brass' : 'bg-line-strong'}`}
            aria-hidden
          />
          <div className="min-w-0">
            <p className="eyebrow text-[10px] text-ink">{titleCase(entry.status)}</p>
            <p className="mt-1 text-[11px] text-stone">
              {formatDateTime(entry.at)}
              {entry.by ? ` · ${titleCase(entry.by)}` : ''}
            </p>
            {entry.note && <p className="mt-1 text-xs leading-relaxed text-graphite">{entry.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function AddressBlock({ title, address }: { title: string; address: Address | null }) {
  if (!address) return null;
  const lines = [
    address.recipient,
    address.line1,
    address.line2,
    [address.city, address.state].filter(Boolean).join(', '),
    [address.postalCode, (!address.country || address.country === 'India') ? 'United States' : address.country].filter(Boolean).join(' · '),
    address.phone,
  ].filter((line) => Boolean(line && String(line).trim()));

  return (
    <div>
      <p className="eyebrow mb-2 text-[10px] text-stone">{title}</p>
      <div className="flex flex-col gap-0.5">
        {lines.map((line, index) => (
          <span key={`${title}-${index}`} className={`text-sm ${index === 0 ? 'text-ink' : 'text-graphite'}`}>
            {line}
          </span>
        ))}
      </div>
      {address.label && <p className="eyebrow mt-2 text-[9px] text-stone">{address.label}</p>}
    </div>
  );
}

/**
 * The invoice is a print-ready HTML document served by the backend, opened in its
 * own tab where the browser's own Print / Save as PDF button turns it into a file.
 */
export function InvoiceLink({ orderId, label = 'View invoice' }: { orderId: string; label?: string }) {
  return (
    <a
      href={`/api/buyer/orders/${encodeURIComponent(orderId)}/invoice`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 border border-ink px-5 py-3 text-xs uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-paper"
    >
      {label}
      <span className="text-[10px] normal-case tracking-normal opacity-70">(opens a print view)</span>
    </a>
  );
}

export function OrderMeta({ order }: { order: Order }) {
  const rows = [
    { label: 'Order placed', value: formatDate(order.createdAt) },
    { label: 'Status', value: ORDER_STATUS_LABELS[order.status] ?? titleCase(order.status) },
    ...(order.payment.paidAt ? [{ label: 'Paid', value: formatDate(order.payment.paidAt) }] : []),
    ...(order.tracking.carrier ? [{ label: 'Carrier', value: order.tracking.carrier }] : []),
    ...(order.tracking.awb ? [{ label: 'Tracking', value: order.tracking.awb }] : []),
    ...(order.tracking.shippedAt ? [{ label: 'Shipped', value: formatDate(order.tracking.shippedAt) }] : []),
    ...(order.tracking.deliveredAt ? [{ label: 'Delivered', value: formatDate(order.tracking.deliveredAt) }] : []),
    ...(order.refund.status && order.refund.status !== 'none'
      ? [{ label: 'Refund', value: `${titleCase(order.refund.status)}${order.refund.amountMinor ? ` · ${(order.refund.amountMinor / 100).toFixed(2)}` : ''}` }]
      : []),
    ...(order.expiresAt ? [{ label: 'Payment window closes', value: formatDateTime(order.expiresAt) }] : []),
  ];

  return (
    <dl className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2">
      {rows.map((row) => (
        <div key={row.label} className="flex flex-col gap-1 bg-paper px-4 py-3">
          <dt className="eyebrow text-[9px] text-stone">{row.label}</dt>
          <dd className="text-sm text-ink">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
