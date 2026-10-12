'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { clientEnvelope, ClientApiError } from '@/lib/client-api';
import { formatPrice } from '@/lib/format';
import type { Artwork } from '@/lib/types';

/**
 * Proposes a price below the asking price. The backend enforces the same rule,
 * so this only stops an obviously invalid submission from making a round trip.
 */
export function MakeOfferDialog({ artwork }: { artwork: Artwork }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const amountNumber = Number(amount);
  const valid = Number.isFinite(amountNumber) && amountNumber > 0 && amountNumber < artwork.price;

  const close = () => {
    setOpen(false);
    setAmount('');
    setMessage('');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!valid) return;
    setSubmitting(true);
    try {
      const payload = await clientEnvelope<{ priceUsd?: number }>('/api/buyer/offers', {
        method: 'POST',
        body: { artworkId: artwork._id, amountUsd: amountNumber, message: message.trim() },
      });
      toast.success(payload.message || 'Offer submitted', {
        description: 'Our team reviews every offer and replies within 48 hours.',
      });
      close();
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ClientApiError ? error.message : 'Could not submit your offer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const field =
    'w-full border border-line-strong bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-stone focus:border-brass';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex-1 border border-line-strong bg-paper px-6 py-3 text-xs uppercase tracking-[0.18em] text-ink transition-colors hover:border-ink hover:bg-parchment"
      >
        Make an offer
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-noir/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Make an offer on ${artwork.title}`}>
          <form onSubmit={submit} className="w-full max-w-md bg-paper">
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
              <div>
                <p className="eyebrow text-brass">Offer</p>
                <h2 className="mt-2 font-serif text-[22px] leading-tight text-ink">Make an offer</h2>
                <p className="mt-1 text-xs text-stone">{artwork.title} · asking {formatPrice(artwork.price)}</p>
              </div>
              <button type="button" onClick={close} aria-label="Close offer form" className="p-2 text-stone transition-colors hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <label className="block">
                <span className="eyebrow mb-2 block text-[10px] text-stone">Your offer (USD)</span>
                <input
                  type="number"
                  min={1}
                  max={artwork.price - 1}
                  step={1}
                  required
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder={String(Math.round(artwork.price * 0.85))}
                  className={field}
                />
                {!valid && amount !== '' && (
                  <span role="alert" className="mt-2 block text-xs leading-relaxed text-wine">
                    Enter an amount below the asking price of {formatPrice(artwork.price)}.
                  </span>
                )}
              </label>

              <label className="block">
                <span className="eyebrow mb-2 block text-[10px] text-stone">Message to our curators (optional)</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Collection context, timeline, framing — anything that helps a curator decide."
                  className={`${field} resize-y`}
                />
                <span className="mt-1 block text-right text-[11px] text-stone">{message.length}/500</span>
              </label>

              <p className="text-[11px] leading-relaxed text-stone">
                An offer is a proposal, not a reservation. The artwork stays on sale until our team accepts your offer.
              </p>
            </div>

            <div className="flex gap-3 px-5 pb-5">
              <button
                type="button"
                onClick={close}
                className="flex-1 border border-line-strong px-6 py-3 text-xs uppercase tracking-[0.18em] text-graphite transition-colors hover:border-ink hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!valid || submitting}
                className="flex-1 bg-ink px-6 py-3 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? 'Sending…' : 'Submit offer'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
