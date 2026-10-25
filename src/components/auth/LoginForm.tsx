'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { AuthInput } from './AuthInput';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { buyer, login } = useAuth();
  const [email, setEmail] = useState('');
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

    const result = await login(email, password);

    if (result.ok) {
      toast.success('Welcome back');
      router.push(target);
      return;
    }

    setError(result.message);
    setLoading(false);
  };

  return (
    <>
      <Link href="/" aria-label="Kalivo Art home" className="font-serif text-[26px] tracking-[-0.01em] text-ink">
        Kalivo<span className="text-brass">.</span>
      </Link>
      <h1 className="mt-8 font-serif text-[30px] leading-tight text-ink">Sign in</h1>
      <p className="mt-3 text-sm leading-relaxed text-graphite">
        New to Kalivo?{' '}
        <Link href="/signup" className="rule-link text-ink">
          Create an account
        </Link>
      </p>

      <form onSubmit={handleSubmit} className="mt-9 space-y-6" noValidate>
        {error && (
          <p role="alert" className="border-l-2 border-wine bg-parchment px-4 py-3 text-sm leading-relaxed text-wine">
            {error}
          </p>
        )}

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
            if (error) setError('');
          }}
          disabled={loading}
        />

        <div>
          <AuthInput
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Your password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (error) setError('');
            }}
            disabled={loading}
          />
          <p className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs leading-relaxed text-stone">
            <Link href="/forgot-password" className="rule-link text-ink">
              Forgot password?
            </Link>
            <span>
              Still stuck?{' '}
              <Link href="/contact" className="rule-link text-graphite hover:text-ink">
                Write to a curator
              </Link>
            </span>
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-ink px-6 py-3.5 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark disabled:opacity-50"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </>
  );
}
