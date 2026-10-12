'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { AuthInput } from './AuthInput';

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { buyer, signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const nextParam = searchParams.get('next');
  const target = nextParam && nextParam.startsWith('/') ? nextParam : '/';

  useEffect(() => {
    if (buyer) router.replace(target);
  }, [buyer, router, target]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    const result = await signup({ name, email, password, phone });

    if (result.ok) {
      toast.success('Account created');
      router.push(target);
      return;
    }

    setError(result.message);
    setLoading(false);
  };

  const clearError = () => {
    if (error) setError('');
  };

  return (
    <>
      <Link href="/" aria-label="Kalivo Art home" className="font-serif text-[26px] tracking-[-0.01em] text-ink">
        Kalivo<span className="text-brass">.</span>
      </Link>
      <h1 className="mt-8 font-serif text-[30px] leading-tight text-ink">Create an account</h1>
      <p className="mt-3 text-sm leading-relaxed text-graphite">
        Already have one?{' '}
        <Link href="/login" className="rule-link text-ink">
          Sign in
        </Link>
      </p>

      <form onSubmit={handleSubmit} className="mt-9 space-y-5" noValidate>
        {error && (
          <p role="alert" className="border-l-2 border-wine bg-parchment px-4 py-3 text-sm leading-relaxed text-wine">
            {error}
          </p>
        )}

        <AuthInput
          label="Name"
          name="name"
          autoComplete="name"
          required
          placeholder="Your full name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearError();
          }}
          disabled={loading}
        />

        <AuthInput
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            clearError();
          }}
          disabled={loading}
        />

        <AuthInput
          label="Phone"
          hint="optional"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="For delivery updates"
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value);
            clearError();
          }}
          disabled={loading}
        />

        <AuthInput
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Create a password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearError();
          }}
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-ink px-6 py-3.5 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark disabled:opacity-50"
        >
          {loading ? 'Creating account…' : 'Create account'}
        </button>

        <p className="text-xs leading-relaxed text-stone">
          By creating an account you agree to our{' '}
          <Link href="/terms" className="rule-link text-graphite hover:text-ink">
            terms of service
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="rule-link text-graphite hover:text-ink">
            privacy policy
          </Link>
          .
        </p>
      </form>
    </>
  );
}
