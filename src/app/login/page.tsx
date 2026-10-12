import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { LoginForm } from '@/components/auth/LoginForm';
import { DEFAULT_QUERY } from '@/lib/catalog-query';
import { getCatalogArtworks } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your Kalivo account to follow offers, orders and saved work.',
};

export default async function LoginPage() {
  const { items } = await getCatalogArtworks({ ...DEFAULT_QUERY, limit: 1, sort: 'price_desc' });

  return (
    <AuthShell artwork={items[0] ?? null} heading="Originals, not prints">
      <Suspense fallback={<div className="h-[320px] animate-fade bg-parchment" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
