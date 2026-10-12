'use client';

import { useArtworkActions } from '@/hooks/useArtworkActions';

/**
 * Cart mutations live in the server-rendered page's tree so the basket itself
 * stays a server read; these two buttons are the only client JavaScript the cart
 * needs.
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

export function ClearCartButton({ count }: { count: number }) {
  const { clearCart, pendingId } = useArtworkActions();
  const busy = pendingId === 'cart';

  return (
    <button
      type="button"
      onClick={clearCart}
      disabled={busy || count === 0}
      className="rule-link text-graphite transition-colors hover:text-wine disabled:cursor-not-allowed disabled:opacity-40"
    >
      {busy ? 'Emptying…' : 'Empty cart'}
    </button>
  );
}
