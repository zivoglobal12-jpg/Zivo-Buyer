'use client';

import { createContext, useContext } from 'react';
import type { StorefrontInfo } from '@/lib/types';

const StorefrontContext = createContext<StorefrontInfo | null>(null);

/** Hands the layout's storefront read to client components (navbar, offer bar, offers panel). */
export function StorefrontProvider({ value, children }: { value: StorefrontInfo | null; children: React.ReactNode }) {
  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}

export function useStorefront(): StorefrontInfo | null {
  return useContext(StorefrontContext);
}
