import Link from 'next/link';
import { ArtworkImage } from '@/components/ArtworkImage';
import { AcceptCounterButton, OfferCountdown, WithdrawOfferButton } from '@/components/account/OfferActions';
import { OFFER_FILTERS, OFFER_STATUS_LABELS, listOffers } from '@/lib/offers';
import { requireBuyer } from '@/lib/session';
import { formatDate, formatDateTime, formatPrice } from '@/lib/format';
import { NOTICE, PAGE_CAPTION, PAGE_HEADER, PAGE_TITLE, TEXT_LINK } from '@/lib/ui';
import type { ArtworkOffer, OfferStatus } from '@/lib/types';

export const metadata = { title: 'My offers' };

interface OffersPageProps {
  searchParams: Promise<{ status?: string }>;
}

function filterHref(status: string): string {
  return `/profile/offers${status ? `?status=${status}` : ''}`;
}

const NEUTRAL_TAG = 'border-line-strong text-graphite';
const TAG_TONES: Record<OfferStatus, string> = {
  pending: NEUTRAL_TAG,
  countered: 'border-brass bg-parchment text-brass-dark',
  accepted: 'border-ink bg-ink text-paper',
  rejected: 'border-line bg-parchment text-stone',
  expired: 'border-line bg-parchment text-stone',
  withdrawn: 'border-line bg-parchment text-stone',
};

function OfferStatusTag({ status }: { status: OfferStatus }) {
  return (
    <span
      className={`eyebrow inline-block border px-2.5 py-1 text-[9px] ${TAG_TONES[status] ?? NEUTRAL_TAG}`}
    >
      {OFFER_STATUS_LABELS[status] ?? status}
    </span>
  );
}

function Amount({ label, value, strong }: { label: string; value?: number | null; strong?: boolean }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-1">
      <span className="eyebrow text-[9px] text-stone">{label}</span>
      <span className={strong ? 'font-serif text-[20px] tabular-nums text-ink' : 'text-sm tabular-nums text-graphite'}>
        {formatPrice(value)}
      </span>
    </div>
  );
}

function Speaker({ children }: { children: React.ReactNode }) {
  return <span className="eyebrow mr-2 text-[9px] text-stone">{children}</span>;
}

function Thread({ offer }: { offer: ArtworkOffer }) {
  if (offer.history.length === 0 && !offer.message) return null;
  return (
    <div className="mt-5 border-t border-line pt-4">
      <p className="eyebrow mb-3 text-[9px] text-stone">Negotiation</p>
      <ul className="flex flex-col gap-3">
        {offer.message ? (
          <li className="text-sm leading-relaxed text-graphite">
            <Speaker>You</Speaker>
            {offer.message}
          </li>
        ) : null}
        {offer.history.map((entry, index) => (
          <li key={`${entry.at}-${index}`} className="text-sm leading-relaxed text-graphite">
            <Speaker>{entry.from === 'buyer' ? 'You' : entry.from === 'admin' ? 'HandiMade' : 'System'}</Speaker>
            {entry.message}
            {entry.amountUsd ? ` · ${formatPrice(entry.amountUsd)}` : ''}
            <span className="ml-2 text-[10px] uppercase tracking-[0.18em] text-mist">{formatDate(entry.at)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function OfferCard({ offer }: { offer: ArtworkOffer }) {
  const artwork = offer.artwork;
  const price = offer.acceptedPriceUsd ?? offer.counterAmountUsd ?? offer.amountUsd;

  return (
    <li className="py-7">
      <div className="flex flex-col gap-5 sm:flex-row">
        <Link
          href={`/product/${artwork?.id ?? offer.artworkId}`}
          aria-label={artwork ? `Open ${artwork.title}` : 'Open artwork'}
          className="relative h-36 w-full shrink-0 overflow-hidden border border-line bg-parchment sm:w-28"
        >
          <ArtworkImage src={artwork?.imageUrl} alt={artwork?.title ?? 'Artwork'} sizes="112px" />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Link
                href={`/product/${artwork?.id ?? offer.artworkId}`}
                className="text-sm uppercase tracking-[0.18em] text-ink transition-colors hover:text-brass-dark"
              >
                {artwork?.title ?? 'This artwork is no longer listed'}
              </Link>
              <p className="eyebrow mt-1.5 text-[9px] text-stone">
                {artwork?.artistName ? `${artwork.artistName} · ` : ''}Offered {formatDate(offer.createdAt)}
              </p>
            </div>
            <OfferStatusTag status={offer.status} />
          </div>

          <div className="mt-5 flex flex-wrap gap-x-8 gap-y-4">
            <Amount label="Asking" value={offer.askingPriceUsd} />
            <Amount label="Your offer" value={offer.amountUsd} />
            <Amount label="Our counter" value={offer.counterAmountUsd} />
            <Amount
              label={offer.status === 'accepted' ? 'Agreed price' : 'Offered'}
              value={offer.status === 'accepted' ? offer.acceptedPriceUsd : null}
              strong
            />
          </div>

          {offer.adminNote && (
            <p className="mt-4 border-l-2 border-brass pl-3 text-sm leading-relaxed text-graphite">
              <span className="eyebrow block text-[9px] text-brass-dark">Note from HandiMade</span>
              {offer.adminNote}
            </p>
          )}

          {offer.status === 'countered' && offer.counterAmountUsd && offer.expiresAt && (
            <div>
              <p className="mt-4 text-xs leading-relaxed text-graphite">
                We can do {formatPrice(offer.counterAmountUsd)}. Accept within the window and the piece is held for you while
                you pay.
              </p>
              <OfferCountdown deadline={offer.expiresAt} caption="left to accept the counter" />
            </div>
          )}

          {offer.status === 'accepted' && !offer.orderId && (
            <div>
              <p className="mt-4 text-xs leading-relaxed text-graphite">
                {offer.acceptedExpiresAt
                  ? 'The piece is held for you at the agreed price. Complete payment before the hold ends.'
                  : 'The price is agreed — pay whenever you are ready.'}
              </p>
              {offer.acceptedExpiresAt && (
                <OfferCountdown deadline={offer.acceptedExpiresAt} caption="left before the hold is released" tone="red" />
              )}
            </div>
          )}

          {offer.status === 'pending' && offer.expiresAt && (
            <p className="mt-4 text-[11px] text-stone">A curator answers by {formatDateTime(offer.expiresAt)}.</p>
          )}

          {(offer.status === 'rejected' || offer.status === 'expired' || offer.status === 'withdrawn') && (
            <p className="mt-4 text-xs leading-relaxed text-stone">
              {offer.status === 'rejected'
                ? 'The gallery declined this offer, so the artwork stays listed at its asking price.'
                : offer.status === 'expired'
                  ? 'This offer lapsed unanswered. Nothing was reserved and nothing was charged.'
                  : 'You withdrew this offer. The artwork was never taken off sale.'}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-4">
            {offer.canAcceptCounter && (
              <AcceptCounterButton
                offerId={offer.id}
                label={`Accept ${formatPrice(offer.counterAmountUsd ?? price)}`}
              />
            )}
            {offer.canPurchase && (
              <Link
                href={`/checkout?offer=${encodeURIComponent(offer.id)}`}
                className="bg-ink px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark"
              >
                Buy at {formatPrice(offer.acceptedPriceUsd ?? price)}
              </Link>
            )}
            {offer.canWithdraw && <WithdrawOfferButton offerId={offer.id} />}
            {offer.orderId && (
              <Link href={`/profile/orders/${offer.orderId}`} className={TEXT_LINK}>
                View the order
              </Link>
            )}
            {!offer.canWithdraw && !offer.canPurchase && artwork?.status === 'active' && (
              <Link href={`/product/${artwork.id}`} className={TEXT_LINK}>
                Make another offer
              </Link>
            )}
          </div>

          <Thread offer={offer} />
        </div>
      </div>
    </li>
  );
}

export default async function OffersPage({ searchParams }: OffersPageProps) {
  await requireBuyer('/profile/offers');
  const params = await searchParams;

  const status = OFFER_FILTERS.some((filter) => filter.value === params.status)
    ? (params.status as OfferStatus)
    : undefined;

  const offers = await listOffers(status);

  return (
    <div className="flex flex-col gap-8">
      <header className={PAGE_HEADER}>
        <p className="eyebrow text-brass">Account</p>
        <h1 className={`mt-4 ${PAGE_TITLE}`}>My offers</h1>
        <p className={PAGE_CAPTION}>
          {offers.length} offer{offers.length === 1 ? '' : 's'}
          {status ? ` ${OFFER_STATUS_LABELS[status].toLowerCase()}` : ''}. An offer is a proposal — nothing is reserved until a
          price is agreed.
        </p>
      </header>

      <nav aria-label="Filter offers by status" className="flex flex-wrap gap-2">
        {OFFER_FILTERS.map((filter) => {
          const active = (filter.value || undefined) === status;
          return (
            <Link
              key={filter.label}
              href={filterHref(filter.value)}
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

      {offers.length === 0 ? (
        <div className={NOTICE}>
          <h2 className="font-serif text-[22px] text-ink">
            {status ? `No offers ${OFFER_STATUS_LABELS[status].toLowerCase()}` : 'No offers yet'}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-graphite">
            {status
              ? 'Try another filter, or see every offer you have made.'
              : 'On any artwork you can propose a price below the asking figure. A curator replies within the window shown on the offer, and a counter-offer holds the piece for you while you decide.'}
          </p>
          <Link
            href="/discover"
            className="mt-7 inline-block bg-ink px-6 py-3 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark"
          >
            Browse artworks
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-line border-y border-line">
          {offers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </ul>
      )}
    </div>
  );
}
