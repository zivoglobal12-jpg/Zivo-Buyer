'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CheckCircle2, MailCheck } from 'lucide-react';
import { AuthInput } from './AuthInput';
import { clientEnvelope, describeClientError } from '@/lib/client-api';

type Step = 'email' | 'reset' | 'done';

const BUTTON =
  'w-full bg-ink px-6 py-3.5 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark disabled:opacity-50';

/**
 * Forgot password in two steps: a 6-digit code goes to the email, then the
 * code and a new password are sent together.
 */
export function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendCode = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter the email you signed up with.');
    setLoading(true);
    try {
      const res = await clientEnvelope('/api/auth/forgot-password', { method: 'POST', body: { email: email.trim() } });
      toast.success(res.message || 'Check your inbox for the code.');
      setStep('reset');
    } catch (err) {
      setError(describeClientError(err));
    } finally {
      setLoading(false);
    }
  };

  const reset = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code)) return setError('Enter the 6-digit code from the email.');
    if (password.length < 6) return setError('Choose a password of at least 6 characters.');
    if (password !== confirm) return setError('The two passwords do not match.');
    setLoading(true);
    try {
      await clientEnvelope('/api/auth/reset-password', { method: 'POST', body: { email: email.trim(), code, password } });
      setStep('done');
    } catch (err) {
      setError(describeClientError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Link href="/" aria-label="Kalivo Art home" className="font-serif text-[26px] tracking-[-0.01em] text-ink">
        Kalivo<span className="text-brass">.</span>
      </Link>

      {step === 'done' ? (
        <div className="mt-10 space-y-5">
          <CheckCircle2 className="h-10 w-10 text-forest" strokeWidth={1.4} />
          <h1 className="font-serif text-[34px] leading-tight text-ink">Password changed</h1>
          <p className="text-sm leading-relaxed text-graphite">Your new password is saved. Sign in to continue to your orders, offers and saved work.</p>
          <button type="button" onClick={() => router.push('/login')} className={BUTTON}>
            Sign in
          </button>
        </div>
      ) : (
        <>
          <h1 className="mt-10 font-serif text-[34px] leading-tight text-ink">{step === 'email' ? 'Forgot your password?' : 'Choose a new password'}</h1>
          <p className="mt-3 text-sm leading-relaxed text-graphite">
            {step === 'email' ? (
              'Enter the email you use for Kalivo. We will send a 6-digit code to reset your password.'
            ) : (
              <>
                We sent a code to <span className="font-medium text-ink">{email.trim()}</span>. It is valid for 10 minutes.
              </>
            )}
          </p>

          {error && (
            <p role="alert" className="mt-6 border-l-2 border-wine bg-wine/5 px-3.5 py-2.5 text-sm text-wine">
              {error}
            </p>
          )}

          {step === 'email' ? (
            <form onSubmit={sendCode} className="mt-8 space-y-6" noValidate>
              <AuthInput
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={loading}
              />
              <button type="submit" disabled={loading} className={BUTTON}>
                {loading ? 'Sending code…' : 'Send code'}
              </button>
            </form>
          ) : (
            <form onSubmit={reset} className="mt-8 space-y-5" noValidate>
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
                onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                disabled={loading}
                className="tracking-[0.4em]"
              />
              <AuthInput
                label="New password"
                hint="at least 6 characters"
                name="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={loading}
              />
              <AuthInput
                label="Confirm new password"
                name="confirm"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                disabled={loading}
              />
              <button type="submit" disabled={loading} className={BUTTON}>
                {loading ? 'Saving…' : 'Save new password'}
              </button>
              <p className="text-center text-xs text-stone">
                Didn’t get it?{' '}
                <button type="button" onClick={() => sendCode()} disabled={loading} className="rule-link text-graphite hover:text-ink">
                  Send a new code
                </button>{' '}
                ·{' '}
                <button type="button" onClick={() => setStep('email')} className="rule-link text-graphite hover:text-ink">
                  Use another email
                </button>
              </p>
            </form>
          )}

          <p className="mt-8 text-sm text-stone">
            Remembered it?{' '}
            <Link href="/login" className="rule-link text-ink">
              Back to sign in
            </Link>
          </p>
        </>
      )}
    </>
  );
}
