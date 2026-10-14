import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { SignupForm } from '@/components/auth/SignupForm';

export const metadata: Metadata = {
  title: 'Create an account',
  description: 'Save work, place offers and track deliveries with a Kalivo account.',
};

export default function SignupPage() {
  return (
    <AuthShell heading="Originals, not prints">
      <Suspense fallback={<div className="h-[420px] animate-fade bg-parchment" />}>
        <SignupForm />
      </Suspense>
    </AuthShell>
  );
}
