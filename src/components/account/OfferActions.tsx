'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { clientEnvelope, describeClientError } from '@/lib/client-api';
import { formatCountdown } from '@/lib/format';

/**
 * The buyer side of a negotiation. A counter-offer and an accepted offer both
 * carry a deadline, so the countdown is part of the action rather than decoration.
 */

const buttonClass =
  'px-5 py-2.5 text-xs uppercase tracking-[0.18em] transition-colors disabled:cursor-not-allowed disabled:opacity-50';

/**
 * Ticks in the browser only: the server renders the absolute deadline, and this
 * replaces it with a live figure once hydrated, so no two paints disagree.
 */
export function OfferCountdown({
  deadline,
  caption,
  tone = 'amber',
}: {
  deadline: string;
  caption: string;
  tone?: 'amber' | 'red';
}) {
  const router = useRouter();
  const [remaining, setRemaining] = useState<number | null>(null);
  const expired = useRef(false);

  useEffect(() => {
    const target = new Date(deadline).getTime();
    if (!Number.isFinite(target)) return;
    const tick = () => {
      const left = target - Date.now();
      setRemaining(left);
      if (left <= 0 && !expired.current) {
        expired.current = true;
        // The window closed while the page was open; let the server's version of
        // the offer (expired, or no longer payable) replace this one.
        router.refresh();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [deadline, router]);

  if (remaining === null || remaining <= 0) return null;

  const tones = {
    amber: 'border-brass-light bg-parchment text-brass-dark',
    red: 'border-wine/40 bg-parchment text-wine',
  } as const;

  return (
    <p className={`eyebrow mt-3 inline-flex items-baseline gap-2 border px-3 py-2 text-[10px] ${tones[tone]}`}>
      <span className="font-semibold tabular-nums">{formatCountdown(remaining)}</span>
      <span>{caption}</span>
    </p>
  );
}

export function AcceptCounterButton({ offerId, label }: { offerId: string; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const accept = async () => {
    setBusy(true);
    try {
      await clientEnvelope(`/api/buyer/offers/${encodeURIComponent(offerId)}/accept`, { method: 'POST' });
      toast.success('Counter accepted', { description: 'Pay within the window shown to make the piece yours.' });
      router.refresh();
    } catch (error) {
      toast.error(describeClientError(error));
      setBusy(false);
    }
  };

  return (
    <button type="button" onClick={accept} disabled={busy} className={`${buttonClass} bg-ink text-paper hover:bg-brass-dark`}>
      {busy ? 'Accepting…' : label}
    </button>
  );
}

export function WithdrawOfferButton({ offerId }: { offerId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const withdraw = async () => {
    setBusy(true);
    try {
      await clientEnvelope(`/api/buyer/offers/${encodeURIComponent(offerId)}/withdraw`, { method: 'POST' });
      toast.success('Offer withdrawn', { description: 'The piece stays on sale at its asking price.' });
      router.refresh();
    } catch (error) {
      toast.error(describeClientError(error));
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={withdraw}
      disabled={busy}
      className={`${buttonClass} border border-line-strong text-graphite hover:border-ink hover:text-ink`}
    >
      {busy ? 'Withdrawing…' : 'Withdraw offer'}
    </button>
  );
}
