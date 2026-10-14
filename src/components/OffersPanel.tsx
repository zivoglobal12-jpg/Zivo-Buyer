'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BadgePercent, Copy, X } from 'lucide-react';
import { toast } from 'sonner';
import { clientFetch } from '@/lib/client-api';
import { formatPrice } from '@/lib/format';
import type { PublicCoupon } from '@/lib/types';

/** Any button on the site can open the panel by dispatching this event. */
export const OPEN_OFFERS_EVENT = 'kalivo:open-offers';

export function openOffers() {
  window.dispatchEvent(new Event(OPEN_OFFERS_EVENT));
}

/** Navbar shortcut to the same panel the side tab opens. */
export function OffersButton() {
  return (
    <button
      type="button"
      onClick={openOffers}
      aria-label="Offers and coupon codes"
      className="flex items-center justify-center transition-colors hover:text-brass-dark"
    >
      <BadgePercent className="h-5 w-5" strokeWidth={1.4} />
    </button>
  );
}

/**
 * The storefront's coupon codes, behind a vertical "Offers" tab pinned to the
 * left edge. Codes come from the backend, which is also what validates them at
 * checkout, so nothing shown here can be redeemed for a different amount.
 */
export function OffersPanel() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [coupons, setCoupons] = useState<PublicCoupon[] | null>(null);

  const show = useCallback(() => setOpen(true), []);

  useEffect(() => {
    window.addEventListener(OPEN_OFFERS_EVENT, show);
    return () => window.removeEventListener(OPEN_OFFERS_EVENT, show);
  }, [show]);

  useEffect(() => {
    if (!open || coupons) return;
    clientFetch<PublicCoupon[]>('/api/buyer/coupons')
      .then(setCoupons)
      .catch(() => setCoupons([]));
  }, [open, coupons]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Checkout already carries the code; a promo tab there is only a distraction.
  if (pathname.startsWith('/checkout')) return null;

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`${code} copied`);
    } catch {
      toast(`Use code ${code} in your cart`);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={show}
        className="fixed left-0 top-1/2 z-40 flex -translate-y-1/2 items-center gap-1.5 bg-ink px-1 py-3 text-paper shadow-lg transition-colors [writing-mode:vertical-rl] rotate-180 hover:bg-brass-dark"
        aria-label="Open offers"
      >
        <BadgePercent className="h-3.5 w-3.5" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">Offers</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-noir/50 sm:items-center" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="offers-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md border border-line bg-paper p-6 shadow-2xl sm:mx-4"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <p className="eyebrow text-[10px] text-brass">Offers</p>
                <h2 id="offers-title" className="mt-2 font-serif text-[24px] leading-tight text-ink">
                  Save on your next piece
                </h2>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close offers" className="text-stone hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>

            <ul className="mt-5 flex flex-col gap-3">
              {coupons === null && <li className="text-sm text-stone">Loading offers…</li>}
              {coupons?.length === 0 && <li className="text-sm text-stone">No offers are running right now.</li>}
              {coupons?.map((coupon) => (
                <li key={coupon.code} className="border border-dashed border-brass bg-parchment p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[15px] font-semibold tracking-[0.12em] text-ink">{coupon.code}</span>
                    <span className="bg-ink px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-paper">
                      {coupon.percentOff ? `${coupon.percentOff}% off` : `${formatPrice(coupon.amountOffUsd)} off`}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-graphite">{coupon.label}</p>
                  {coupon.minSubtotalUsd > 0 && (
                    <p className="mt-1 text-[11px] text-stone">Minimum order {formatPrice(coupon.minSubtotalUsd)}</p>
                  )}
                  <div className="mt-3 flex gap-4 text-xs">
                    <button type="button" onClick={() => copy(coupon.code)} className="rule-link flex items-center gap-1 text-graphite hover:text-ink">
                      <Copy className="h-3.5 w-3.5" /> Copy code
                    </button>
                    <Link
                      href={`/cart?coupon=${encodeURIComponent(coupon.code)}`}
                      onClick={() => setOpen(false)}
                      className="rule-link text-graphite hover:text-ink"
                    >
                      Apply to cart
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
