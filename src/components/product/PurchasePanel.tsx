'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { ViewInRoomButton } from '../ViewInRoomDialog';
import { MakeOfferDialog } from './MakeOfferDialog';
import { AcceptCounterButton, OfferCountdown, WithdrawOfferButton } from '@/components/account/OfferActions';
import { useArtworkActions } from '@/hooks/useArtworkActions';
import { formatDateTime, formatPrice } from '@/lib/format';
import type { Artwork } from '@/lib/types';

export function PurchasePanel({ artwork }: { artwork: Artwork }) {
  const { addToCart, pendingId } = useArtworkActions();
  const sold = artwork.status === 'sold';
  const onHold = artwork.status === 'reserved';
  const busy = pendingId === artwork._id;
  const offer = artwork.openOffer ?? null;
  const heldByMe = Boolean(artwork.heldByMe);
  const agreed = offer?.status === 'accepted' ? offer : null;

  const cartDisabled = (onHold && !heldByMe) || busy;

  const primary =
    'flex w-full items-center justify-center gap-2 bg-ink px-8 py-4 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark';

  return (
    <div className="flex flex-col gap-6 border-b border-line py-6">
      <div>
        <p className="font-serif text-[32px] leading-none tracking-[-0.01em] text-ink">
          {agreed ? formatPrice(agreed.acceptedPriceUsd ?? agreed.amountUsd) : formatPrice(artwork.price)}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-stone">
          {agreed
            ? 'Agreed price on your offer. The piece is held for you while the window is open.'
            : sold
              ? 'This artwork has been sold.'
              : onHold && !heldByMe
                ? 'On hold while another buyer completes checkout.'
                : onHold
                  ? 'Held for you. Completing checkout keeps it, and the hold renews if you pay again.'
                  : 'One-of-a-kind original. Insured worldwide shipping at checkout.'}
        </p>
        {agreed && artwork.price !== agreed.acceptedPriceUsd && (
          <p className="mt-1 text-[11px] text-stone line-through">Asking {formatPrice(artwork.price)}</p>
        )}
      </div>

      {sold ? (
        <Link href="/discover" className={primary}>
          Find something similar
        </Link>
      ) : agreed ? (
        <div className="flex flex-col gap-3">
          <Link href={`/checkout?offer=${encodeURIComponent(agreed.id)}`} className={primary}>
            Buy at agreed price
          </Link>
          {agreed.acceptedExpiresAt && (
            <OfferCountdown deadline={agreed.acceptedExpiresAt} caption="left before the piece goes back on sale" tone="red" />
          )}
          <Link href="/profile/offers" className="rule-link self-start text-[11px] uppercase tracking-[0.18em] text-stone hover:text-ink">
            My offers
          </Link>
        </div>
      ) : (
        <>
          {artwork.isInCart ? (
            <Link href="/cart" className={primary}>
              <ShoppingCart className="h-4 w-4" />
              In cart — view cart
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(artwork._id)}
              disabled={cartDisabled}
              className={`${primary} disabled:cursor-not-allowed disabled:bg-mist disabled:text-paper`}
            >
              {onHold && !heldByMe ? 'Currently on hold' : busy ? 'Adding…' : 'Add to cart'}
            </button>
          )}

          <div className="flex gap-3">
            {offer ? (
              <div className="flex-1 border border-line-strong bg-parchment px-4 py-3">
                <p className="eyebrow text-[10px] text-stone">Your offer</p>
                <p className="mt-1 text-sm text-ink">
                  {formatPrice(offer.amountUsd)}
                  {offer.status === 'pending' ? ' · under review' : ''}
                  {offer.status === 'countered' && offer.counterAmountUsd
                    ? ` · we countered at ${formatPrice(offer.counterAmountUsd)}`
                    : ''}
                </p>
                {offer.status === 'pending' && offer.expiresAt && (
                  <p className="mt-1 text-[11px] text-stone">A curator replies by {formatDateTime(offer.expiresAt)}.</p>
                )}
                {offer.status === 'countered' && offer.expiresAt && (
                  <OfferCountdown deadline={offer.expiresAt} caption="left to accept the counter" />
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {offer.status === 'countered' && offer.counterAmountUsd && (
                    <AcceptCounterButton
                      offerId={offer.id}
                      label={`Accept ${formatPrice(offer.counterAmountUsd)}`}
                    />
                  )}
                  <WithdrawOfferButton offerId={offer.id} />
                  <Link
                    href="/profile/offers"
                    className="rule-link self-center text-[11px] uppercase tracking-[0.18em] text-stone hover:text-ink"
                  >
                    My offers
                  </Link>
                </div>
              </div>
            ) : onHold && !heldByMe ? (
              <p className="eyebrow flex-1 border border-line px-4 py-3 text-[10px] text-stone">
                Offers reopen once this piece is available
              </p>
            ) : (
              <MakeOfferDialog artwork={artwork} />
            )}
            <ViewInRoomButton artwork={artwork} />
          </div>
        </>
      )}
    </div>
  );
}
