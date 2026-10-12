import Link from 'next/link';
import { OrderItems, OrderStatusTag } from '@/components/commerce/OrderBlocks';
import { ORDER_FILTERS, listOrders } from '@/lib/commerce';
import { requireBuyer } from '@/lib/session';
import { formatDate, formatPrice } from '@/lib/format';
import { NOTICE, PAGE_CAPTION, PAGE_HEADER, PAGE_TITLE, PRIMARY, TEXT_LINK } from '@/lib/ui';
import type { OrderStatus } from '@/lib/types';

export const metadata = { title: 'My orders' };

interface OrdersPageProps {
  searchParams: Promise<{ status?: string; page?: string }>;
}

function pageHref(status: string, page: number): string {
  const search = new URLSearchParams();
  if (status) search.set('status', status);
  if (page > 1) search.set('page', String(page));
  const query = search.toString();
  return `/profile/orders${query ? `?${query}` : ''}`;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  await requireBuyer('/profile/orders');
  const params = await searchParams;

  const status = ORDER_FILTERS.some((filter) => filter.value === params.status) ? (params.status as OrderStatus) : undefined;
  const page = Math.max(Number(params.page) || 1, 1);

  const { items, total, hasMore } = await listOrders(status, page);

  return (
    <div className="flex flex-col gap-8">
      <header className={PAGE_HEADER}>
        <p className="eyebrow text-brass">Account</p>
        <h1 className={`mt-4 ${PAGE_TITLE}`}>My orders</h1>
        <p className={PAGE_CAPTION}>
          {total} order{total === 1 ? '' : 's'}
          {status ? ` marked ${status.replace(/_/g, ' ')}` : ''}
        </p>
      </header>

      <nav aria-label="Filter orders by status" className="flex flex-wrap gap-2">
        {ORDER_FILTERS.map((filter) => {
          const active = (filter.value || undefined) === status;
          return (
            <Link
              key={filter.label}
              href={pageHref(filter.value, 1)}
              aria-current={active ? 'page' : undefined}
              className={`border px-4 py-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                active
                  ? 'border-ink bg-ink text-paper'
                  : 'border-line-strong text-graphite hover:border-ink hover:text-ink'
              }`}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>

      {items.length === 0 ? (
        <div className={NOTICE}>
          <h2 className="font-serif text-[22px] text-ink">
            {status ? `No orders marked ${status.replace(/_/g, ' ')}` : 'No orders yet'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-graphite">
            {status
              ? 'Try another filter, or view all of your orders.'
              : 'When you buy a piece it appears here with its payment, dispatch and delivery record.'}
          </p>
          <Link href="/discover" className={`${PRIMARY} mt-7 inline-block`}>
            Browse artworks
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-line border-y border-line">
          {items.map((order) => (
            <li key={order.id} className="py-6">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <Link
                    href={`/profile/orders/${order.id}`}
                    className="text-sm uppercase tracking-[0.18em] text-ink transition-colors hover:text-brass-dark"
                  >
                    {order.orderNumber}
                  </Link>
                  <p className="eyebrow mt-1 text-[9px] text-stone">Placed {formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-serif text-[20px] tabular-nums text-ink">{formatPrice(order.amounts.totalUsd)}</span>
                  <OrderStatusTag status={order.status} />
                </div>
              </div>
              <OrderItems items={order.items} />
              <div className="mt-3 flex flex-wrap gap-5">
                <Link href={`/profile/orders/${order.id}`} className={TEXT_LINK}>
                  Order details
                </Link>
                {order.canPay && (
                  <Link
                    href={`/profile/orders/${order.id}`}
                    className="rule-link text-xs text-brass-dark transition-colors hover:text-ink"
                  >
                    Payment outstanding
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {(page > 1 || hasMore) && (
        <nav aria-label="Order pages" className="flex items-center justify-between">
          {page > 1 ? (
            <Link href={pageHref(status ?? '', page - 1)} className={TEXT_LINK}>
              Newer orders
            </Link>
          ) : (
            <span />
          )}
          {hasMore && (
            <Link href={pageHref(status ?? '', page + 1)} className={TEXT_LINK}>
              Older orders
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
