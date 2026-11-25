'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BrandLogo } from '../BrandLogo';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { MailCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { clientEnvelope, describeClientError } from '@/lib/client-api';
import { AuthInput } from './AuthInput';

type Step = 'details' | 'verify';

const BUTTON =
  'w-full bg-ink px-6 py-3.5 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark disabled:opacity-50';

/**
 * Signup in two steps: the details are checked and a 6-digit code goes to the
 * email, then the account is created only with that code.
 */
export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { buyer, signup } = useAuth();
  const [step, setStep] = useState<Step>('details');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const nextParam = searchParams.get('next');
  const target = nextParam && nextParam.startsWith('/') ? nextParam : '/';

  useEffect(() => {
    if (buyer) router.replace(target);
  }, [buyer, router, target]);

  const details = () => ({ name: name.trim(), email: email.trim(), password });

  const sendCode = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Please enter a valid email address.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      const res = await clientEnvelope('/api/auth/signup-code', { method: 'POST', body: details() });
      toast.success(res.message || 'Check your inbox for the code.');
      setCode('');
      setStep('verify');
    } catch (err) {
      setError(describeClientError(err));
    } finally {
      setLoading(false);
    }
  };

  const createAccount = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code)) return setError('Enter the 6-digit code from the email.');
    setLoading(true);

    const result = await signup({ ...details(), code });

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
      <Link href="/" aria-label="HandiMade home">
        <BrandLogo height={52} />
      </Link>
      <h1 className="mt-8 font-serif text-[30px] leading-tight text-ink">
        {step === 'details' ? 'Create an account' : 'Verify your email'}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-graphite">
        {step === 'details' ? (
          <>
            Already have one?{' '}
            <Link href="/login" className="rule-link text-ink">
              Sign in
            </Link>
          </>
        ) : (
          <>
            We sent a 6-digit code to <span className="font-medium text-ink">{email.trim()}</span>. It is valid for 10 minutes.
          </>
        )}
      </p>

      {error && (
        <p role="alert" className="mt-6 border-l-2 border-wine bg-parchment px-4 py-3 text-sm leading-relaxed text-wine">
          {error}
        </p>
      )}

      {step === 'details' ? (
        <form onSubmit={sendCode} className="mt-9 space-y-5" noValidate>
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

          <button type="submit" disabled={loading} className={BUTTON}>
            {loading ? 'Sending code…' : 'Continue'}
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
      ) : (
        <form onSubmit={createAccount} className="mt-8 space-y-5" noValidate>
          <div className="flex items-center gap-2 text-xs text-stone">
            <MailCheck className="h-4 w-4 text-brass" /> Check your inbox and spam folder.
          </div>
          <AuthInput
            label="6-digit code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="123456"
            value={code}
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, '').slice(0, 6));
              clearError();
            }}
            disabled={loading}
            className="tracking-[0.4em]"
          />
          <button type="submit" disabled={loading} className={BUTTON}>
            {loading ? 'Creating account…' : 'Verify & create account'}
          </button>
          <p className="text-center text-xs text-stone">
            Didn’t get it?{' '}
            <button type="button" onClick={() => sendCode()} disabled={loading} className="rule-link text-graphite hover:text-ink">
              Send a new code
            </button>{' '}
            ·{' '}
            <button
              type="button"
              onClick={() => {
                setStep('details');
                setError('');
              }}
              className="rule-link text-graphite hover:text-ink"
            >
              Change email
            </button>
          </p>
        </form>
      )}
    </>
  );
}
