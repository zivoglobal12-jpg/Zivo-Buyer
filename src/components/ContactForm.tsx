'use client';

import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { clientEnvelope, describeClientError } from '@/lib/client-api';


type Stage = 'idle' | 'saving' | 'done';

interface FieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  required?: boolean;
  optional?: boolean;
}

function Field({ id, label, type = 'text', value, onChange, autoComplete, required, optional }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow mb-2 block text-[10px] text-graphite">
        {label}
        {optional && <span className="ml-2 font-normal normal-case tracking-normal text-stone">optional</span>}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        required={required}
        className="w-full border border-line-strong bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-stone focus:border-ink"
      />
    </div>
  );
}

/**
 * Topics come from SELL → Storefront Content → Contact. `?topic=advisory` (from
 * the art-advice band) preselects the first topic that mentions advisory.
 */
export function ContactForm({ topics, initialTopic }: { topics: string[]; initialTopic?: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState(
    () => (initialTopic === 'advisory' && topics.find((t) => /advis/i.test(t))) || topics[0] || 'General'
  );
  const [message, setMessage] = useState('');
  const [stage, setStage] = useState<Stage>('idle');
  const [error, setError] = useState('');

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (message.trim().length < 10) {
      setError('Please add a little more detail so we can answer properly.');
      return;
    }

    setStage('saving');
    setError('');
    try {
      await clientEnvelope<never>('/api/site/contact', {
        method: 'POST',
        body: { name: name.trim(), email: email.trim(), phone: phone.trim(), topic, message: message.trim() },
      });
      setStage('done');
    } catch (caught) {
      setStage('idle');
      setError(describeClientError(caught));
    }
  };

  if (stage === 'done') {
    return (
      <div className="border border-line bg-parchment p-8" role="status">
        <p className="eyebrow mb-3 flex items-center gap-2 text-brass">
          <Check className="h-4 w-4" /> Message received
        </p>
        <p className="text-[15px] leading-relaxed text-ink">
          A curator reads every note personally. Expect a reply at <span className="font-medium">{email}</span> within
          two working days.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field id="contact-name" label="Your name" value={name} onChange={setName} autoComplete="name" required />
        <Field
          id="contact-email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          required
        />
      </div>

      <Field
        id="contact-phone"
        label="Phone"
        value={phone}
        onChange={setPhone}
        autoComplete="tel"
        optional
      />

      <div>
        <span className="eyebrow mb-2 block text-[10px] text-graphite">What is it about?</span>
        <div className="flex flex-wrap gap-2">
          {topics.map((option) => {
            const selected = option === topic;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setTopic(option)}
                aria-pressed={selected}
                className={`border px-3.5 py-2 text-xs transition-colors ${
                  selected
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line-strong bg-paper text-graphite hover:border-ink hover:text-ink'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="eyebrow mb-2 block text-[10px] text-graphite">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            if (error) setError('');
          }}
          required
          placeholder="Which work, which wall, what timeline — the more specific you are, the more useful the reply."
          className="w-full resize-y border border-line-strong bg-paper px-3.5 py-3 text-sm leading-relaxed text-ink outline-none transition-colors placeholder:text-stone focus:border-ink"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs leading-relaxed text-wine">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={stage === 'saving'}
        className="bg-ink px-8 py-3.5 text-xs tracking-[0.15em] uppercase text-paper transition-colors hover:bg-brass-dark disabled:opacity-50"
      >
        {stage === 'saving' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
