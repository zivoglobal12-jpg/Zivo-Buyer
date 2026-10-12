import { apiData } from './server-api';
import type { ArtworkOffer, OfferStatus } from './types';

/**
 * Server-side offer reads. The backend answers with the buyer's own negotiation
 * threads, newest first, so the page filters by status instead of paging.
 */
export async function listOffers(status?: OfferStatus): Promise<ArtworkOffer[]> {
  const items = await apiData<ArtworkOffer[]>('/buyer/offers', { auth: 'required', query: { status } });
  return items ?? [];
}

/** An offer still waiting on an answer from either side, or on its payment window. */
export function isOpenOffer(offer: ArtworkOffer): boolean {
  if (offer.status === 'pending' || offer.status === 'countered') return true;
  return offer.status === 'accepted' && !offer.orderId;
}

/** The offer list's status filter, kept in one place so chips and URLs agree. */
export const OFFER_FILTERS: Array<{ value: '' | OfferStatus; label: string }> = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Under review' },
  { value: 'countered', label: 'Counter-offered' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Declined' },
  { value: 'expired', label: 'Expired' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

/** Human labels for every status an offer can hold. */
export const OFFER_STATUS_LABELS: Record<OfferStatus, string> = {
  pending: 'Under review',
  countered: 'Counter-offered',
  accepted: 'Accepted',
  rejected: 'Declined',
  expired: 'Expired',
  withdrawn: 'Withdrawn',
};
