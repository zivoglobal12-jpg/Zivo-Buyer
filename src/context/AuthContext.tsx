'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { clientEnvelope } from '@/lib/client-api';
import type { BuyerProfile } from '@/lib/types';

export interface AuthResult {
  ok: boolean;
  message: string;
}

interface AuthContextValue {
  buyer: BuyerProfile | null;
  cartCount: number;
  savedCount: number;
  /** Applies a partial update locally so badges change without a round trip. */
  patchBuyer: (partial: Partial<BuyerProfile>) => void;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (input: { name: string; email: string; password: string; phone?: string; code: string }) => Promise<AuthResult>;
  logout: () => Promise<AuthResult>;
  refreshBuyer: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

type SessionOverride = { kind: 'set'; buyer: BuyerProfile } | { kind: 'clear' } | null;

/**
 * Seeded by the root layout's server-side profile read, so the very first paint
 * already knows the cart badge and whether anyone is signed in — the flash a
 * localStorage session caused is not reproducible from here.
 */
export function AuthProvider({
  initialBuyer,
  children,
}: {
  initialBuyer: BuyerProfile | null;
  children: ReactNode;
}) {
  const router = useRouter();
  // null means "follow the server"; anything else is a deliberate local change
  // that stands until the next server render replaces it.
  const [override, setOverride] = useState<SessionOverride>(null);
  const buyer = override === null ? initialBuyer : override.kind === 'clear' ? null : override.buyer;

  const patchBuyer = useCallback(
    (partial: Partial<BuyerProfile>) => {
      setOverride((current) => {
        const base = current === null ? initialBuyer : current.kind === 'set' ? current.buyer : null;
        if (!base) return current;
        return { kind: 'set', buyer: { ...base, ...partial } };
      });
    },
    [initialBuyer]
  );

  const loadBuyer = useCallback(async () => {
    const profile = await fetchProfile();
    setOverride(profile ? { kind: 'set', buyer: profile } : { kind: 'clear' });
  }, []);

  const submit = useCallback(
    async (path: string, body: Record<string, unknown>): Promise<AuthResult> => {
      try {
        await clientEnvelope(path, { method: 'POST', body });
      } catch (error) {
        return { ok: false, message: error instanceof Error ? error.message : 'Something went wrong' };
      }
      // The handler set the cookie; load the real profile so the cart badge and
      // wishlist count are right immediately, then let server components follow.
      await loadBuyer();
      router.refresh();
      return { ok: true, message: '' };
    },
    [loadBuyer, router]
  );

  const logout = useCallback(async (): Promise<AuthResult> => {
    try {
      await clientEnvelope('/api/auth/logout', { method: 'POST' });
    } catch {
      // A failed logout call still means this tab forgets the session.
    }
    setOverride({ kind: 'clear' });
    router.refresh();
    return { ok: true, message: '' };
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      buyer,
      cartCount: buyer?.cartCount ?? 0,
      savedCount: buyer?.savedCount ?? 0,
      patchBuyer,
      login: (email, password) => submit('/api/auth/login', { email, password }),
      signup: (input) => submit('/api/auth/signup', input),
      logout,
      refreshBuyer: loadBuyer,
    }),
    [buyer, patchBuyer, submit, logout, loadBuyer]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

async function fetchProfile(): Promise<BuyerProfile | null> {
  try {
    const payload = await clientEnvelope<BuyerProfile>('/api/buyer/profile');
    return payload.data ?? null;
  } catch {
    return null;
  }
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
