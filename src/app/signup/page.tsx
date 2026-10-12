import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { SignupForm } from '@/components/auth/SignupForm';
import { DEFAULT_QUERY } from '@/lib/catalog-query';
import { getCatalogArtworks } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Create an account',
  description: 'Save work, place offers and track deliveries with a Kalivo account.',
};

export default async function SignupPage() {
  const { items } = await getCatalogArtworks({ ...DEFAULT_QUERY, limit: 1, sort: 'price_desc' });

  return (
    <AuthShell artwork={items[0] ?? null} heading="Originals, not prints">
      <Suspense fallback={<div className="h-[420px] animate-fade bg-parchment" />}>
        <SignupForm />
      </Suspense>
    </AuthShell>
  );
}
