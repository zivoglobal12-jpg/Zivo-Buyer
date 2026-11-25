'use client';

import { useCallback, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { clientEnvelope, describeClientError } from '@/lib/client-api';

/**
 * The cart, wishlist and share actions every artwork surface needs. Kept in one
 * place so a card, the detail page and the cart all agree on what a failed or
 * unauthenticated attempt does.
 */
export function useArtworkActions() {
  const router = useRouter();
  const pathname = usePathname();
  const { buyer, refreshBuyer } = useAuth();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const signInFirst = useCallback(() => {
    const here = `${pathname}${typeof window === 'undefined' ? '' : window.location.search}`;
    toast('Sign in to keep this artwork', {
      description: 'Your cart and saved pieces follow your account.',
    });
    router.push(`/login?next=${encodeURIComponent(here)}`);
  }, [pathname, router]);

  const run = useCallback(
    async (id: string, work: () => Promise<string | void>) => {
      setPendingId(id);
      try {
        const message = await work();
        if (message) toast.success(message);
        await refreshBuyer();
        // Server components render each artwork's saved/cart state, so they need
        // a fresh render for the button to show the new truth.
        router.refresh();
      } catch (error) {
        toast.error(describeClientError(error));
      } finally {
        setPendingId(null);
      }
    },
    [refreshBuyer, router]
  );

  const addToCart = useCallback(
    (artworkId: string) => {
      if (!buyer) return signInFirst();
      return run(artworkId, async () => {
        const payload = await clientEnvelope<{ count: number }>('/api/buyer/cart', {
          method: 'POST',
          body: { artworkId },
        });
        // The confirmation doubles as the way into the cart, so the buyer does not
        // have to hunt for the bag icon after adding.
        toast.success(payload.message || 'Added to cart', {
          action: { label: 'View cart', onClick: () => router.push('/cart') },
        });
      });
    },
    [buyer, run, signInFirst, router]
  );

  const openCart = useCallback(() => router.push('/cart'), [router]);

  const removeLineFromCart = useCallback(
    (artworkId: string) => {
      if (!buyer) return signInFirst();
      return run(artworkId, async () => {
        await clientEnvelope(`/api/buyer/cart/${encodeURIComponent(artworkId)}`, { method: 'DELETE' });
        return 'Removed from cart';
      });
    },
    [buyer, run, signInFirst]
  );

  const saveArtwork = useCallback(
    (artworkId: string, isSaved: boolean) => {
      if (!buyer) return signInFirst();
      return run(artworkId, async () => {
        if (isSaved) {
          await clientEnvelope(`/api/buyer/wishlist/${encodeURIComponent(artworkId)}`, { method: 'DELETE' });
          return 'Removed from saved artworks';
        }
        await clientEnvelope('/api/buyer/wishlist', { method: 'POST', body: { artworkId } });
        return 'Saved to your list';
      });
    },
    [buyer, run, signInFirst]
  );

  const share = useCallback(async (title: string, artworkId: string) => {
    const url = `${window.location.origin}/product/${artworkId}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} — HandiMade`, url });
        return;
      } catch (error) {
        // Closing the native sheet is the user's choice, not a failure.
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied');
    } catch {
      toast.error('Could not share this artwork. Please copy the address bar link.');
    }
  }, []);

  return {
    isSignedIn: Boolean(buyer),
    pendingId,
    addToCart,
    openCart,
    removeLineFromCart,
    saveArtwork,
    share,
    signInFirst,
  };
}
