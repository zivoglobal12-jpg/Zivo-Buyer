'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { clientEnvelope, describeClientError } from '@/lib/client-api';
import { describeRazorpayFailure, openRazorpayCheckout, SCRIPT_LOAD_FAILED } from '@/lib/razorpay';
import type { PaymentSession } from '@/lib/types';

export interface PayButtonProps {
  /**
   * Creates (or reopens) the gateway order this button pays for. Resolving is
   * the buyer's signal that money is about to be asked for, so it must only
   * resolve with a session the backend actually issued.
   */
  start: () => Promise<PaymentSession>;
  label: string;
  busyLabel?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * Drives one Razorpay checkout and its server-side confirmation.
 *
 * The overlay is optimistic; the order is not. Capture only happens once the
 * backend has verified the HMAC signature, so a buyer who closes the window,
 * gets declined, or loses connectivity mid-flow cannot end up with an order the
 * system believes is paid.
 */
export function PayButton({ start, label, busyLabel = 'Opening secure payment…', className, disabled }: PayButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const session = useRef<PaymentSession | null>(null);
  const verified = useRef(false);
  const declined = useRef<string | null>(null);

  const goToOrder = (orderId: string) => {
    router.refresh();
    router.push(`/profile/orders/${orderId}`);
  };

  const verify = async (result: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
    const current = session.current;
    if (!current) return;
    verified.current = true;

    try {
      await clientEnvelope<{ orderNumber: string }>('/api/buyer/payments/verify', {
        method: 'POST',
        body: {
          orderId: current.orderId,
          gatewayOrderId: result.razorpay_order_id,
          gatewayPaymentId: result.razorpay_payment_id,
          signature: result.razorpay_signature,
        },
      });
      toast.success('Payment confirmed');
      router.refresh();
      router.push(`/checkout/success?order=${encodeURIComponent(current.orderId)}`);
    } catch (cause) {
      // The gateway did take the money, so this must not read as a failed
      // purchase: the webhook reconciles the order if this request is lost.
      verified.current = false;
      setError(
        `The payment was accepted but your order could not be confirmed just now (${describeClientError(cause)}). ` +
          `Check order ${current.orderNumber} in a minute; if it still shows as unpaid, contact HandiMade with that number.`
      );
    }
  };

  const dismiss = async () => {
    const current = session.current;
    if (!current || verified.current) return;

    if (declined.current) {
      // A declined attempt with the window closed is the end of this payment:
      // release the hold instead of parking the artwork for the rest of it.
      try {
        await clientEnvelope('/api/buyer/payments/failed', {
          method: 'POST',
          body: { orderId: current.orderId, reason: declined.current },
        });
      } catch {
        // The order still expires on its own, so the release is not lost.
      }
    }
    goToOrder(current.orderId);
  };

  const handlePay = async () => {
    setError(null);
    verified.current = false;
    declined.current = null;
    setBusy(true);

    let created: PaymentSession;
    try {
      created = await start();
    } catch (cause) {
      setBusy(false);
      setError(describeClientError(cause));
      return;
    }
    session.current = created;

    const opened = await openRazorpayCheckout(created.init, {
      onSuccess: (result) => void verify(result),
      onFailure: (result) => {
        const message = describeRazorpayFailure(result);
        declined.current = message;
        toast.error(message);
      },
      onDismiss: () => void dismiss(),
    });

    setBusy(false);
    if (!opened) {
      // Nothing was opened, so the order stays pending and payable from My Orders.
      setError(`${SCRIPT_LOAD_FAILED} Your order ${created.orderNumber} is saved — you can pay again from My Orders.`);
      session.current = null;
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={handlePay}
        disabled={disabled || busy}
        className={
          className ??
          'w-full bg-ink px-8 py-4 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark disabled:cursor-not-allowed disabled:bg-mist disabled:text-paper'
        }
      >
        {busy ? busyLabel : label}
      </button>

      {error && (
        <p role="alert" className="border-l-2 border-wine bg-parchment p-3 text-sm leading-relaxed text-wine">
          {error}
        </p>
      )}
    </div>
  );
}
