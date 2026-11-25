import type { RazorpayInit } from './types';

/**
 * Razorpay's checkout overlay. Browser-only: the script is fetched when the
 * buyer actually presses pay, so a visitor who never checks out does not pay for
 * a third-party script, and a failed load is reported instead of silently
 * leaving a dead button.
 */

const CHECKOUT_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface RazorpayFailure {
  error?: {
    code?: string;
    description?: string;
    message?: string;
    reason?: string;
  };
}

export interface RazorpayHandlers {
  onSuccess: (result: RazorpaySuccess) => void;
  onFailure: (result: RazorpayFailure) => void;
  onDismiss: () => void;
}

interface RazorpayInstance {
  open(): void;
  on(event: 'payment.failed', handler: (result: RazorpayFailure) => void): void;
}

type RazorpayConstructor = new (options: {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  notes: Record<string, string>;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  modal: { ondismiss: () => void };
  handler: (result: RazorpaySuccess) => void;
}) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

let loader: Promise<boolean> | null = null;

function loadCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  if (!loader) {
    loader = new Promise<boolean>((resolve) => {
      const script = document.createElement('script');
      script.src = CHECKOUT_SCRIPT;
      script.async = true;
      script.onload = () => resolve(Boolean(window.Razorpay));
      script.onerror = () => {
        // Let a later attempt re-fetch rather than reuse a broken promise.
        loader = null;
        script.remove();
        resolve(false);
      };
      document.head.appendChild(script);
    });
  }
  return loader;
}

export const SCRIPT_LOAD_FAILED =
  'The secure payment window could not be loaded. Please check your connection, disable any blocking extension and try again.';

/** Opens the overlay; resolves false when it could not be opened at all. */
export async function openRazorpayCheckout(init: RazorpayInit, handlers: RazorpayHandlers): Promise<boolean> {
  if (!init.keyId || !init.gatewayOrderId) return false;

  const ready = await loadCheckoutScript();
  const Razorpay = window.Razorpay;
  if (!ready || !Razorpay) return false;

  const instance = new Razorpay({
    key: init.keyId,
    order_id: init.gatewayOrderId,
    amount: init.amountMinor,
    currency: init.currency,
    name: 'HandiMade',
    description: `Order ${init.orderNumber}`,
    notes: { orderNumber: init.orderNumber },
    prefill: { name: init.name, email: init.email, contact: init.contact },
    theme: { color: '#1c1917' },
    modal: { ondismiss: handlers.onDismiss },
    handler: handlers.onSuccess,
  });

  instance.on('payment.failed', handlers.onFailure);
  instance.open();
  return true;
}

export function describeRazorpayFailure(result: RazorpayFailure): string {
  const detail = result.error?.description || result.error?.message || result.error?.reason;
  return detail ? `Payment failed: ${detail}` : 'The payment could not be completed.';
}
