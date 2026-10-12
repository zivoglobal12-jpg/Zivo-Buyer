'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { clientEnvelope, describeClientError } from '@/lib/client-api';
import { ERROR_BAND, FIELD, PRIMARY, WARN_BAND } from '@/lib/ui';
import type { BuyerProfile } from '@/lib/types';

const fieldClass = FIELD;
const labelClass = 'eyebrow flex flex-col gap-1.5 text-[9px] text-stone';
const buttonClass = PRIMARY;

export function ProfileDetailsForm({ buyer }: { buyer: BuyerProfile }) {
  const { refreshBuyer } = useAuth();
  const [name, setName] = useState(buyer.name);
  const [phone, setPhone] = useState(buyer.phone);
  const [newsletter, setNewsletter] = useState(buyer.newsletterOptIn);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clean =
    name.trim() === buyer.name && phone.trim() === buyer.phone && newsletter === buyer.newsletterOptIn;

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await clientEnvelope('/api/buyer/profile', {
        method: 'PUT',
        body: { name: name.trim(), phone: phone.trim(), newsletterOptIn: newsletter },
      });
      await refreshBuyer();
      toast.success('Account details saved');
    } catch (cause) {
      setError(describeClientError(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <label className={labelClass}>
        Full name
        <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} minLength={2} required />
      </label>

      <label className={labelClass}>
        Phone
        <input
          className={fieldClass}
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          inputMode="tel"
          placeholder="Used by the courier if they need to reach you"
        />
      </label>

      <label className="flex items-start gap-2 text-sm text-graphite">
        <input
          type="checkbox"
          checked={newsletter}
          onChange={(event) => setNewsletter(event.target.checked)}
          className="mt-0.5 h-4 w-4 accent-brass"
        />
        Email me new arrivals and exhibition news.
      </label>

      <p className="text-[11px] leading-relaxed text-stone">
        Your email address is your sign-in identity and cannot be edited here, so that a link or a shared device can never
        move your orders somewhere you are not looking.
      </p>

      {error && <p role="alert" className={ERROR_BAND}>{error}</p>}

      <button type="submit" disabled={busy || clean} className={buttonClass}>
        {busy ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mismatch = confirm.length > 0 && confirm !== next;
  const ready = current.length > 0 && next.length >= 6 && confirm === next && !busy;

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await clientEnvelope('/api/buyer/password', {
        method: 'PUT',
        body: { currentPassword: current, newPassword: next },
      });
      setCurrent('');
      setNext('');
      setConfirm('');
      toast.success('Password updated');
    } catch (cause) {
      setError(describeClientError(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <label className={labelClass}>
        Current password
        <input
          className={fieldClass}
          type="password"
          value={current}
          onChange={(event) => setCurrent(event.target.value)}
          autoComplete="current-password"
          required
        />
      </label>
      <label className={labelClass}>
        New password
        <input
          className={fieldClass}
          type="password"
          value={next}
          onChange={(event) => setNext(event.target.value)}
          autoComplete="new-password"
          minLength={6}
          required
        />
      </label>
      <label className={labelClass}>
        Confirm new password
        <input
          className={fieldClass}
          type="password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          autoComplete="new-password"
          required
          aria-invalid={mismatch}
        />
      </label>

      {mismatch && <p className="text-[11px] text-wine">The two new passwords do not match.</p>}
      {next.length > 0 && next.length < 6 && <p className={WARN_BAND}>At least 6 characters.</p>}
      {error && <p role="alert" className={ERROR_BAND}>{error}</p>}

      <button type="submit" disabled={!ready} className={buttonClass}>
        {busy ? 'Updating…' : 'Change password'}
      </button>
    </form>
  );
}
