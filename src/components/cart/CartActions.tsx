'use client';

import { useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Check, TicketPercent, X } from 'lucide-react';
import { useArtworkActions } from '@/hooks/useArtworkActions';
import { FIELD } from '@/lib/ui';

/**
 * Cart mutations live in the server-rendered page's tree so the basket itself
 * stays a server read; these are the only client JavaScript the cart needs.
 */

export function RemoveLineButton({ artworkId, title }: { artworkId: string; title: string }) {
  const { removeLineFromCart, pendingId } = useArtworkActions();
  const busy = pendingId === artworkId;

  return (
    <button
      type="button"
      onClick={() => removeLineFromCart(artworkId)}
      disabled={busy}
      className="rule-link text-xs text-graphite transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
    >
      {busy ? 'Removing…' : 'Remove'}
      <span className="sr-only"> {title} from cart</span>
    </button>
  );
}

/**
 * The code travels in the URL (`?coupon=`), so the server-rendered totals, the
 * checkout link and a page refresh all agree on it. The backend validates it
 * on every read and again when the order is created.
 */
export function CouponForm({ applied, error }: { applied?: { code: string; label: string } | null; error?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [code, setCode] = useState(params.get('coupon') ?? '');

  const go = (next: string) => {
    const query = new URLSearchParams(params.toString());
    if (next) query.set('coupon', next.trim().toUpperCase());
    else query.delete('coupon');
    const qs = query.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  if (applied) {
    return (
      <div className="flex items-center justify-between gap-3 border border-dashed border-brass bg-paper px-3 py-2.5">
        <span className="flex min-w-0 items-center gap-2 text-sm text-ink">
          <Check className="h-4 w-4 shrink-0 text-brass-dark" />
          <span className="truncate">
            <strong className="font-semibold tracking-wide">{applied.code}</strong>
            <span className="text-graphite"> · {applied.label}</span>
          </span>
        </span>
        <button
          type="button"
          onClick={() => {
            setCode('');
            go('');
          }}
          aria-label={`Remove coupon ${applied.code}`}
          className="text-stone transition-colors hover:text-wine"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (code.trim()) go(code);
      }}
    >
      <label htmlFor="coupon" className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-stone">
        <TicketPercent className="h-3.5 w-3.5" /> Coupon code
      </label>
      <div className="flex gap-2">
        <input
          id="coupon"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="e.g. HANDIMADE10"
          autoComplete="off"
          className={`${FIELD} uppercase`}
        />
        <button
          type="submit"
          disabled={!code.trim()}
          className="shrink-0 bg-ink px-4 text-[11px] uppercase tracking-[0.16em] text-paper transition-colors hover:bg-brass-dark disabled:cursor-not-allowed disabled:bg-mist"
        >
          Apply
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-[11px] leading-relaxed text-wine">{error}</p>}
    </form>
  );
}
