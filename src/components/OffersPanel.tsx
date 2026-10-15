'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BadgePercent, Check, Copy, Megaphone, ShieldCheck, Truck, X } from 'lucide-react';
import { toast } from 'sonner';
import { clientFetch } from '@/lib/client-api';
import { formatPrice } from '@/lib/format';
import type { PublicCoupon, StorefrontInfo } from '@/lib/types';

/** Any button on the site can open the panel by dispatching this event. */
export const OPEN_OFFERS_EVENT = 'kalivo:open-offers';

export function openOffers() {
  window.dispatchEvent(new Event(OPEN_OFFERS_EVENT));
}

/**
 * Coupons and announcements, both managed in the SELL admin (Storefront →
 * Coupons / Store Settings). One request per page load, shared by the bar and the panel.
 */
let storefrontRequest: Promise<StorefrontInfo> | null = null;
function loadStorefront(): Promise<StorefrontInfo> {
  if (!storefrontRequest) {
    storefrontRequest = clientFetch<StorefrontInfo>('/api/buyer/storefront').catch(() => {
      storefrontRequest = null;
      return { coupons: [], announcements: [] };
    });
  }
  return storefrontRequest;
}

function useStorefront(enabled = true) {
  const [info, setInfo] = useState<StorefrontInfo | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    loadStorefront().then((data) => live && setInfo(data));
    return () => {
      live = false;
    };
  }, [enabled]);
  return info;
}

/** Shown when the admin has not written any announcements of their own. */
const DEFAULT_LINES = [
  { key: 'shipping', icon: Truck, text: 'Complimentary insured shipping on every artwork' },
  { key: 'original', icon: ShieldCheck, text: 'Every piece is an original, reviewed by our curators' },
];

function offerAmount(coupon: PublicCoupon) {
  return coupon.percentOff ? `${coupon.percentOff}% OFF` : `${formatPrice(coupon.amountOffUsd)} OFF`;
}

/** Navbar shortcut to the offers panel. */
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

const ROTATE_MS = 3500;

/**
 * The announcement strip above the navbar. Messages take turns, sliding up one
 * at a time; the coupon lines open the offers panel. Every claim here is one the
 * checkout actually honours (complimentary insured shipping, backend coupons).
 */
export function OfferBar() {
  const pathname = usePathname();
  const router = useRouter();
  const storefront = useStorefront();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const announcements = storefront?.announcements ?? [];
  const messages: Array<{ key: string; icon: React.ReactNode; text: string; offer?: boolean; link?: string }> = [
    ...(storefront?.coupons ?? []).map((coupon) => ({
      key: coupon.code,
      icon: <BadgePercent className="h-3.5 w-3.5 shrink-0" />,
      text: `${offerAmount(coupon)} with code ${coupon.code}${coupon.minSubtotalUsd ? ` on orders over ${formatPrice(coupon.minSubtotalUsd)}` : ''}`,
      offer: true,
    })),
    ...(announcements.length
      ? announcements.map((a) => ({
          key: `a:${a.id}`,
          icon: <Megaphone className="h-3.5 w-3.5 shrink-0" />,
          text: a.text,
          link: a.link || undefined,
        }))
      : DEFAULT_LINES.map(({ key, icon: Icon, text }) => ({ key, icon: <Icon className="h-3.5 w-3.5 shrink-0" />, text }))),
  ];
  const count = messages.length;

  useEffect(() => {
    if (paused || count <= 1) return;
    const timer = setInterval(() => setIndex((value) => (value + 1) % count), ROTATE_MS);
    return () => clearInterval(timer);
  }, [paused, count]);

  if (pathname.startsWith('/checkout') || pathname === '/login' || pathname === '/signup') return null;

  const active = index % count;

  return (
    <div
      role="region"
      aria-label="Offers and announcements"
      className="relative h-12 w-full overflow-hidden bg-plum text-paper sm:h-10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {messages.map((message, i) => (
        <button
          key={message.key}
          type="button"
          onClick={() => (message.link ? router.push(message.link) : openOffers())}
          tabIndex={i === active ? 0 : -1}
          aria-hidden={i !== active}
          className={`absolute inset-0 flex items-center justify-center gap-2 px-6 text-[12px] leading-snug tracking-wide transition-all duration-500 ease-out sm:text-[13px] ${
            i === active ? 'translate-y-0 opacity-100' : i < active ? '-translate-y-full opacity-0' : 'translate-y-full opacity-0'
          }`}
        >
          {message.icon}
          <span className={`line-clamp-2 text-center ${message.offer ? 'font-semibold underline decoration-brass-light underline-offset-4' : ''}`}>
            {message.text}
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * The coupon sheet: a bottom sheet on phones, a centred card on wider screens.
 * Codes come from the backend, which also validates them at checkout, so
 * nothing shown here can be redeemed for a different amount.
 */
export function OffersPanel() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const coupons = useStorefront(open)?.coupons ?? null;

  const show = useCallback(() => setOpen(true), []);

  useEffect(() => {
    window.addEventListener(OPEN_OFFERS_EVENT, show);
    return () => window.removeEventListener(OPEN_OFFERS_EVENT, show);
  }, [show]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open || pathname.startsWith('/checkout')) return null;

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      toast.success(`${code} copied`);
    } catch {
      toast(`Use code ${code} in your cart`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex animate-fade items-end justify-center bg-noir/55 backdrop-blur-[2px] sm:items-center"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="offers-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md animate-rise overflow-hidden rounded-t-2xl bg-paper shadow-2xl sm:mx-4 sm:rounded-2xl"
      >
        <div className="relative bg-plum px-6 pb-6 pt-7 text-paper">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close offers"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-paper/10 text-paper transition-colors hover:bg-paper/20"
          >
            <X className="h-4 w-4" />
          </button>
          <p className="eyebrow text-[10px] text-brass-light">Kalivo offers</p>
          <h2 id="offers-title" className="mt-2 font-serif text-[26px] leading-tight">
            Save on your next original
          </h2>
          <p className="mt-2 text-[13px] text-paper/70">Apply a code in your cart. One code per order.</p>
        </div>

        <ul className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto px-5 py-6">
          {coupons === null && <li className="text-sm text-stone">Loading offers…</li>}
          {coupons?.length === 0 && <li className="text-sm text-stone">No offers are running right now.</li>}
          {coupons?.map((coupon) => (
            <li key={coupon.code} className="relative flex overflow-hidden rounded-xl border border-line bg-parchment">
              {/* Ticket stub with punched notches */}
              <div className="relative flex w-24 shrink-0 flex-col items-center justify-center bg-plum px-2 py-4 text-center text-paper">
                <span className="font-serif text-[26px] leading-none">
                  {coupon.percentOff ? `${coupon.percentOff}%` : formatPrice(coupon.amountOffUsd)}
                </span>
                <span className="mt-1 text-[10px] uppercase tracking-[0.2em] text-paper/75">off</span>
                <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-paper" />
                <span className="absolute -bottom-2 -right-2 h-4 w-4 rounded-full bg-paper" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1 border-l border-dashed border-line-strong p-4">
                <p className="text-sm font-medium text-ink">{coupon.label}</p>
                {coupon.minSubtotalUsd > 0 && (
                  <p className="text-[11px] text-stone">On orders over {formatPrice(coupon.minSubtotalUsd)}</p>
                )}
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copy(coupon.code)}
                    className="flex items-center gap-1.5 rounded-md border border-dashed border-plum/50 bg-paper px-2.5 py-1.5 font-mono text-[12px] font-semibold tracking-[0.12em] text-plum transition-colors hover:bg-plum hover:text-paper"
                    aria-label={`Copy code ${coupon.code}`}
                  >
                    {coupon.code}
                    {copied === coupon.code ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                  <Link
                    href={`/cart?coupon=${encodeURIComponent(coupon.code)}`}
                    onClick={() => setOpen(false)}
                    className="ml-auto rounded-md bg-ink px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-brass-dark"
                  >
                    Apply
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
