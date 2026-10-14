import { apiData, apiList, isApiError } from './server-api';
import type { Artwork, ArtworkOffer, CartState, Order, OrderStatus } from './types';

/**
 * Server-side commerce reads. Every one of these needs the buyer cookie, so an
 * anonymous visitor is redirected by the page rather than shown somebody else's
 * basket.
 */

export async function getCartState(coupon?: string): Promise<CartState> {
  return apiData<CartState>('/buyer/cart', { auth: 'required', query: { coupon: coupon || undefined } });
}

export async function listOrders(
  status?: OrderStatus,
  page = 1
): Promise<{ items: Order[]; total: number; hasMore: boolean }> {
  const { items, pagination } = await apiList<Order>('/buyer/orders', {
    auth: 'required',
    query: { status, page, limit: 20 },
  });
  return { items: items ?? [], total: pagination?.total ?? items?.length ?? 0, hasMore: Boolean(pagination?.hasMore) };
}

/** Mongo answers a malformed id with a 500; that is not a state the buyer can act on. */
const OBJECT_ID = /^[0-9a-f]{24}$/i;

/** Null means this buyer has no such order, which the page turns into a not-found view. */
export async function findOrder(id: string): Promise<Order | null> {
  if (!OBJECT_ID.test(id)) return null;
  try {
    return await apiData<Order>(`/buyer/orders/${encodeURIComponent(id)}`, { auth: 'required' });
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  }
}

export async function getWishlist(): Promise<Artwork[]> {
  return apiData<Artwork[]>('/buyer/wishlist', { auth: 'required' });
}

export async function findOffer(id: string): Promise<ArtworkOffer | null> {
  if (!OBJECT_ID.test(id)) return null;
  try {
    return await apiData<ArtworkOffer>(`/buyer/offers/${encodeURIComponent(id)}`, { auth: 'required' });
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  }
}

/** The order list's status filter, kept in one place so chips and URLs agree. */
export const ORDER_FILTERS: Array<{ value: '' | OrderStatus; label: string }> = [
  { value: '', label: 'All' },
  { value: 'pending_payment', label: 'Awaiting payment' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'return_requested', label: 'Return requested' },
  { value: 'cancelled', label: 'Cancelled' },
];

/** Human labels for every status the backend can put an order in. */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: 'Awaiting payment',
  payment_failed: 'Payment failed',
  confirmed: 'Confirmed',
  processing: 'Preparing for dispatch',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  completed: 'Completed',
  cancelled: 'Cancelled',
  return_requested: 'Return requested',
  returned: 'Returned',
  refunded: 'Refunded',
};
