'use client';

import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { clientEnvelope, describeClientError } from '@/lib/client-api';
import type { Envelope } from '@/lib/types';

interface NewsletterFormProps {
  /** Where the signup came from, so the admin list can tell the bands apart. */
  source?: string;
  tone?: 'ink' | 'paper';
}

type Stage = 'idle' | 'saving' | 'done';

export function NewsletterForm({ source = 'home-collector-list', tone = 'paper' }: NewsletterFormProps) {
  const [email, setEmail] = useState('');
  const [stage, setStage] = useState<Stage>('idle');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const isPaper = tone === 'paper';

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    if (!value) {
      setError('Enter your email address.');
      return;
    }

    setStage('saving');
    setError('');
    try {
      const payload = (await clientEnvelope<never>('/api/site/newsletter', {
        method: 'POST',
        body: { email: value, source },
      })) as Envelope<never> & { message?: string };
      setStage('done');
      setMessage(payload.message || 'You are on the list.');
    } catch (caught) {
      setStage('idle');
      setError(describeClientError(caught));
    }
  };

  if (stage === 'done') {
    return (
      <p
        className={`flex items-start gap-2.5 text-sm leading-relaxed ${
          isPaper ? 'text-ink' : 'text-paper'
        }`}
        role="status"
      >
        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${isPaper ? 'text-brass' : 'text-brass-light'}`} />
        {message}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md" noValidate>
      <div
        className={`flex items-center gap-3 border-b pb-2 ${
          isPaper ? 'border-line-strong focus-within:border-ink' : 'border-paper/35 focus-within:border-brass-light'
        }`}
      >
        <label className="sr-only" htmlFor={`newsletter-${source}`}>
          Email address
        </label>
        <input
          id={`newsletter-${source}`}
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError('');
          }}
          disabled={stage === 'saving'}
          placeholder="you@example.com"
          className={`w-full bg-transparent text-sm outline-none placeholder:text-stone disabled:opacity-60 ${
            isPaper ? 'text-ink' : 'text-paper placeholder:text-paper/45'
          }`}
        />
        <button
          type="submit"
          disabled={stage === 'saving'}
          aria-label="Join the collector list"
          className={`flex h-9 w-9 shrink-0 items-center justify-center transition-colors disabled:opacity-50 ${
            isPaper ? 'text-ink hover:text-brass-dark' : 'text-paper hover:text-brass-light'
          }`}
        >
          {stage === 'saving' ? (
            <span className="eyebrow text-[10px]">…</span>
          ) : (
            <ArrowRight className="h-5 w-5" />
          )}
        </button>
      </div>
      {error && (
        <p role="alert" className={`mt-3 text-xs leading-relaxed ${isPaper ? 'text-wine' : 'text-brass-light'}`}>
          {error}
        </p>
      )}
    </form>
  );
}
