'use client';

import { useState } from 'react';
import { describeClientError } from '@/lib/client-api';
import type { Address } from '@/lib/types';

export interface AddressDraft {
  label: string;
  recipient: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefaultShipping: boolean;
}

const EMPTY: AddressDraft = {
  label: 'Home',
  recipient: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'United States',
  isDefaultShipping: false,
};

export function draftFromAddress(address: Address): AddressDraft {
  return {
    label: address.label || 'Home',
    recipient: address.recipient || '',
    phone: address.phone || '',
    line1: address.line1 || '',
    line2: address.line2 || '',
    city: address.city || '',
    state: address.state || '',
    postalCode: address.postalCode || '',
    country: (!address.country || address.country === 'India') ? 'United States' : address.country,
    isDefaultShipping: Boolean(address.isDefaultShipping),
  };
}

/** The fields the backend will not accept an address without. */
const REQUIRED: Array<{ key: keyof AddressDraft; label: string }> = [
  { key: 'recipient', label: 'Recipient name' },
  { key: 'phone', label: 'Mobile number' },
  { key: 'line1', label: 'Address line 1' },
  { key: 'city', label: 'City' },
  { key: 'postalCode', label: 'Postal code' },
];

interface AddressFormProps {
  initial?: Partial<AddressDraft>;
  submitLabel: string;
  /** Resolves once the address is stored; throwing keeps the message in the form. */
  onSubmit: (draft: AddressDraft) => Promise<void>;
  onCancel?: () => void;
}

export function AddressForm({ initial, submitLabel, onSubmit, onCancel }: AddressFormProps) {
  const [draft, setDraft] = useState<AddressDraft>({ ...EMPTY, ...initial });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof AddressDraft) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value =
      event.target.type === 'checkbox' ? (event.target as HTMLInputElement).checked : event.target.value;
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const missing = REQUIRED.filter((field) => !String(draft[field.key]).trim());

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (missing.length) {
      setError(`${missing.map((field) => field.label).join(', ')} required`);
      return;
    }
    setBusy(true);
    try {
      await onSubmit(draft);
    } catch (cause) {
      setError(describeClientError(cause));
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'w-full border border-line-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-stone focus:border-brass disabled:bg-parchment disabled:text-stone';
  const labelClass = 'eyebrow flex flex-col gap-1.5 text-[9px] text-stone';

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          Label
          <input className={inputClass} value={draft.label} onChange={set('label')} placeholder="Home" maxLength={40} />
        </label>
        <label className={labelClass}>
          Recipient name *
          <input className={inputClass} value={draft.recipient} onChange={set('recipient')} autoComplete="name" required />
        </label>
        <label className={`${labelClass} sm:col-span-2`}>
          Address line 1 *
          <input className={inputClass} value={draft.line1} onChange={set('line1')} autoComplete="address-line1" required />
        </label>
        <label className={`${labelClass} sm:col-span-2`}>
          Address line 2
          <input className={inputClass} value={draft.line2} onChange={set('line2')} autoComplete="address-line2" />
        </label>
        <label className={labelClass}>
          City *
          <input className={inputClass} value={draft.city} onChange={set('city')} autoComplete="address-level2" required />
        </label>
        <label className={labelClass}>
          State
          <input className={inputClass} value={draft.state} onChange={set('state')} autoComplete="address-level1" />
        </label>
        <label className={labelClass}>
          Postal code *
          <input className={inputClass} value={draft.postalCode} onChange={set('postalCode')} autoComplete="postal-code" required />
        </label>
        <label className={labelClass}>
          Country
          <input className={inputClass} value={draft.country} onChange={set('country')} autoComplete="country-name" />
        </label>
        <label className={`${labelClass} sm:col-span-2`}>
          <span>
            Mobile number * <span className="normal-case tracking-normal">· for the courier on delivery day</span>
          </span>
          <input
            className={inputClass}
            value={draft.phone}
            onChange={set('phone')}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+1 (555) 123-4567"
            pattern="[0-9+\-\s\(\)]{6,20}"
            title="Digits, spaces and + - ( ) only"
            required
          />
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm text-graphite">
        <input
          type="checkbox"
          checked={draft.isDefaultShipping}
          onChange={set('isDefaultShipping')}
          className="h-4 w-4 accent-brass"
        />
        Use as my default delivery address
      </label>

      {error && (
        <p role="alert" className="border-l-2 border-wine bg-parchment p-3 text-sm leading-relaxed text-wine">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={busy}
          className="bg-ink px-6 py-3 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark disabled:cursor-not-allowed disabled:bg-mist disabled:text-paper"
        >
          {busy ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="border border-line-strong px-6 py-3 text-xs uppercase tracking-[0.18em] text-graphite transition-colors hover:border-ink hover:text-ink"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
