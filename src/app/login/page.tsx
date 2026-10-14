import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your Kalivo account to follow offers, orders and saved work.',
};

export default function LoginPage() {
  return (
    <AuthShell heading="Originals, not prints">
      <Suspense fallback={<div className="h-[320px] animate-fade bg-parchment" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
