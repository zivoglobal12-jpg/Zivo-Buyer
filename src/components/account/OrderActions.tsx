'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { PayButton } from '@/components/PayButton';
import { clientEnvelope, clientFetch, describeClientError } from '@/lib/client-api';
import { DANGER, ERROR_BAND, FIELD, PANEL, PRIMARY } from '@/lib/ui';
import type { Order, PaymentSession, RazorpayInit } from '@/lib/types';

/**
 * The buyer-side order actions. Each one only appears when the backend says the
 * order is in a state that allows it, so a press never meets a 409.
 */

const formClass = `flex flex-col gap-3 ${PANEL}`;
const fieldClass = FIELD;
const primaryClass = PRIMARY;
const dangerClass = DANGER;
const quietClass = 'px-6 py-3 text-xs uppercase tracking-[0.18em] text-stone transition-colors hover:text-ink';
const titleClass = 'text-sm font-medium text-ink';
const captionClass = 'text-xs leading-relaxed text-stone';
const labelClass = 'eyebrow flex flex-col gap-1.5 text-[9px] text-stone';

export function PayAgainButton({ order }: { order: Order }) {
  const start = async (): Promise<PaymentSession> => {
    const init = await clientFetch<RazorpayInit>(`/api/buyer/orders/${encodeURIComponent(order.id)}/pay`, {
      method: 'POST',
    });
    return { orderId: order.id, orderNumber: order.orderNumber, init };
  };

  return <PayButton start={start} label={`Pay ${order.orderNumber}`} busyLabel="Reopening secure payment…" />;
}

export function CancelOrderButton({ orderId, orderNumber }: { orderId: string; orderNumber: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await clientEnvelope(`/api/buyer/orders/${encodeURIComponent(orderId)}/cancel`, {
        method: 'POST',
        body: { reason: reason.trim() || 'Cancelled by buyer' },
      });
      toast.success(`Order ${orderNumber} cancelled`);
      router.refresh();
    } catch (cause) {
      setError(describeClientError(cause));
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className={dangerClass}>
        Cancel this order
      </button>
    );
  }

  return (
    <form
      className={formClass}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <p className={titleClass}>Cancel order {orderNumber}</p>
      <p className={captionClass}>
        The artworks go straight back on sale for other buyers. This cannot be undone — you would have to add them to your
        cart again.
      </p>
      <label className={labelClass}>
        Reason (optional)
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          rows={2}
          maxLength={500}
          className={fieldClass}
          placeholder="Changed my mind, found another piece, delivery timing."
        />
      </label>
      {error && <p role="alert" className={ERROR_BAND}>{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className={dangerClass}>
          {busy ? 'Cancelling…' : 'Confirm cancellation'}
        </button>
        <button type="button" onClick={() => setConfirming(false)} className={quietClass}>
          Keep the order
        </button>
      </div>
    </form>
  );
}

export function RequestReturnForm({ orderId, orderNumber }: { orderId: string; orderNumber: string }) {
  const router = useRouter();
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = reason.trim();
  const canSubmit = trimmed.length >= 10 && !busy;

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await clientEnvelope(`/api/buyer/orders/${encodeURIComponent(orderId)}/return`, {
        method: 'POST',
        body: { reason: trimmed },
      });
      toast.success(`Return requested for ${orderNumber}`);
      setReason('');
      router.refresh();
    } catch (cause) {
      setError(describeClientError(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      className={formClass}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <p className={titleClass}>Request a return</p>
      <p className={captionClass}>
        Returns are accepted within 14 days of delivery. Tell us what is wrong with the piece and our team will arrange the
        collection and refund.
      </p>
      <label className={labelClass}>
        Reason
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          rows={3}
          maxLength={1000}
          required
          className={fieldClass}
          placeholder="Damaged in transit, not as described, colour differs in person."
        />
      </label>
      {trimmed.length > 0 && trimmed.length < 10 && (
        <p className="text-[11px] leading-relaxed text-brass-dark">
          Please give at least 10 characters so the team can act on it.
        </p>
      )}
      {error && <p role="alert" className={ERROR_BAND}>{error}</p>}
      <button type="submit" disabled={!canSubmit} className={primaryClass}>
        {busy ? 'Sending…' : 'Submit return request'}
      </button>
    </form>
  );
}
