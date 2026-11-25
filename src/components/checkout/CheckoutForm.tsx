'use client';

import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { PayButton } from '@/components/PayButton';
import { OrderTotals } from '@/components/commerce/OrderTotals';
import { AddressForm, type AddressDraft } from '@/components/account/AddressForm';
import { clientFetch, describeClientError } from '@/lib/client-api';
import { formatPrice } from '@/lib/format';
import type { Address, Amounts, BuyerProfile, CheckoutResult, PaymentSession } from '@/lib/types';

export interface CheckoutLine {
  artworkId: string;
  title: string;
  artistName: string;
  priceUsd: number;
  listPriceUsd?: number;
  note?: string;
}

interface CheckoutFormProps {
  buyer: BuyerProfile;
  lines: CheckoutLine[];
  amounts: Amounts;
  offerId?: string;
  couponCode?: string;
}

const SECTION_HEADING = 'eyebrow border-b border-line pb-3 text-[10px] text-stone';
const LINK_BUTTON = 'rule-link self-start text-xs text-graphite transition-colors hover:text-ink';

/**
 * Collects where the piece is going, then asks the backend to lock the artworks
 * and open a Razorpay order. The totals shown here are computed server-side and
 * only ever a preview: checkout re-prices everything from the artwork records, so
 * a price change between the two renders is caught rather than honoured.
 */
export function CheckoutForm({ buyer, lines, amounts, offerId, couponCode }: CheckoutFormProps) {
  const [addresses, setAddresses] = useState<Address[]>(buyer.addresses);
  const [selectedId, setSelectedId] = useState<string>(
    () => buyer.addresses.find((address) => address.isDefaultShipping)?._id ?? buyer.addresses[0]?._id ?? ''
  );
  const [adding, setAdding] = useState(addresses.length === 0);
  const [notes, setNotes] = useState('');

  const selected = addresses.find((address) => address._id === selectedId) ?? null;
  // Addresses saved before the number became mandatory are topped up here rather
  // than failing at the gateway.
  const needsPhone = Boolean(selected && !selected.phone?.trim());
  const [phoneDraft, setPhoneDraft] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);

  const savePhone = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected) return;
    setSavingPhone(true);
    try {
      const updated = await clientFetch<Address>(`/api/buyer/addresses/${encodeURIComponent(selected._id)}`, {
        method: 'PUT',
        body: { phone: phoneDraft.trim() },
      });
      setAddresses((current) => current.map((address) => (address._id === updated._id ? updated : address)));
      setPhoneDraft('');
      toast.success('Mobile number saved');
    } catch (cause) {
      toast.error(describeClientError(cause));
    } finally {
      setSavingPhone(false);
    }
  };
  const total = amounts.totalUsd;

  const saveAddress = async (draft: AddressDraft) => {
    const created = await clientFetch<Address>('/api/buyer/addresses', { method: 'POST', body: draft });
    setAddresses((current) => {
      // The backend promotes a first address to default, so clear the flag on the
      // others locally too rather than leaving two rows that both claim it.
      const next = draft.isDefaultShipping
        ? current.map((address) => ({ ...address, isDefaultShipping: false }))
        : [...current];
      return [...next, created];
    });
    setSelectedId(created._id);
    setAdding(false);
    toast.success('Delivery address saved');
  };

  const startPayment = async (): Promise<PaymentSession> => {
    if (!selected) {
      throw new Error('Choose a delivery address before paying.');
    }
    const body: Record<string, unknown> = { addressId: selected._id, notes };
    if (offerId) body.offerId = offerId;
    else if (couponCode) body.couponCode = couponCode;

    const result = await clientFetch<CheckoutResult>('/api/buyer/checkout', { method: 'POST', body });
    return {
      orderId: result.order.id,
      orderNumber: result.order.orderNumber,
      init: result.checkout,
    };
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
      <div className="flex flex-col gap-10">
        <section>
          <h2 className={SECTION_HEADING}>Delivery address</h2>

          {addresses.length > 0 && (
            <div className="mb-5 mt-5 flex flex-col gap-3">
              {addresses.map((address) => (
                <label
                  key={address._id}
                  className={`flex cursor-pointer gap-3 border p-4 transition-colors ${
                    selectedId === address._id
                      ? 'border-ink bg-parchment'
                      : 'border-line-strong bg-paper hover:border-ink'
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    checked={selectedId === address._id}
                    onChange={() => setSelectedId(address._id)}
                    className="mt-1 h-4 w-4 shrink-0 accent-brass"
                  />
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="eyebrow text-[9px] text-stone">{address.label}</span>
                      {address.isDefaultShipping && (
                        <span className="eyebrow border border-line-strong px-2 py-0.5 text-[9px] text-graphite">
                          Default
                        </span>
                      )}
                    </span>
                    <span className="mt-1.5 block text-sm text-ink">
                      {address.recipient}
                      {address.phone ? ` · ${address.phone}` : ''}
                    </span>
                    <span className="block text-sm text-graphite">
                      {[address.line1, address.line2].filter(Boolean).join(', ')}
                    </span>
                    <span className="block text-sm text-graphite">
                      {[address.city, address.state, address.postalCode, (!address.country || address.country === 'India') ? 'United States' : address.country].filter(Boolean).join(', ')}
                    </span>
                  </span>
                </label>
              ))}

              {needsPhone && !adding && (
                <form onSubmit={savePhone} className="border-l-2 border-brass bg-parchment p-4">
                  <label htmlFor="checkout-phone" className="text-sm text-ink">
                    Add a mobile number for this delivery
                  </label>
                  <p className="mt-1 text-[11px] text-stone">The courier calls this number on delivery day.</p>
                  <div className="mt-3 flex gap-2">
                    <input
                      id="checkout-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      pattern="[0-9+\-\s\(\)]{6,20}"
                      title="Digits, spaces and + - ( ) only"
                      placeholder="+1 (555) 123-4567"
                      value={phoneDraft}
                      onChange={(event) => setPhoneDraft(event.target.value)}
                      className="w-full border border-line-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-brass"
                    />
                    <button
                      type="submit"
                      disabled={savingPhone || !phoneDraft.trim()}
                      className="shrink-0 bg-ink px-4 text-[11px] uppercase tracking-[0.16em] text-paper transition-colors hover:bg-brass-dark disabled:cursor-not-allowed disabled:bg-mist"
                    >
                      {savingPhone ? 'Saving…' : 'Save'}
                    </button>
                  </div>
                </form>
              )}

              {!adding && (
                <button type="button" onClick={() => setAdding(true)} className={LINK_BUTTON}>
                  Deliver somewhere else
                </button>
              )}
            </div>
          )}

          {adding && (
            <div className="mt-5 border border-line bg-parchment p-5">
              <h3 className="eyebrow mb-4 text-[10px] text-stone">New address</h3>
              <AddressForm
                initial={{
                  recipient: buyer.name,
                  phone: buyer.phone,
                  isDefaultShipping: addresses.length === 0,
                }}
                submitLabel="Save and use this address"
                onSubmit={saveAddress}
                onCancel={addresses.length > 0 ? () => setAdding(false) : undefined}
              />
            </div>
          )}

          {addresses.length === 0 && !adding && (
            <button type="button" onClick={() => setAdding(true)} className={`${LINK_BUTTON} mt-5`}>
              Add a delivery address
            </button>
          )}

          <p className="mt-5 text-[11px] leading-relaxed text-stone">
            Deliveries are tracked, and the reference appears on your order as soon as the gallery dispatches it.
          </p>
        </section>

        <section>
          <h2 className={SECTION_HEADING}>Your selection</h2>
          <ul className="mt-2 flex flex-col divide-y divide-line">
            {lines.map((line) => (
              <li key={line.artworkId} className="flex justify-between gap-6 py-4">
                <div className="min-w-0">
                  <Link
                    href={`/product/${line.artworkId}`}
                    className="font-serif text-[16px] leading-snug text-ink transition-colors hover:text-brass-dark"
                  >
                    {line.title}
                  </Link>
                  <p className="mt-1 text-xs text-graphite">{line.artistName}</p>
                  {line.note && <p className="mt-1 text-[11px] text-stone">{line.note}</p>}
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm tabular-nums text-ink">{formatPrice(line.priceUsd)}</p>
                  {line.listPriceUsd !== undefined && line.listPriceUsd !== line.priceUsd && (
                    <p className="mt-1 text-[11px] tabular-nums text-stone line-through">
                      {formatPrice(line.listPriceUsd)}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className={SECTION_HEADING}>
            Notes for the gallery <span className="text-[9px] normal-case tracking-normal text-stone">(optional)</span>
          </h2>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Framing preferences, delivery instructions, a preferred collection window."
            className="mt-5 w-full resize-y border border-line-strong bg-paper p-3 text-sm text-ink outline-none transition-colors placeholder:text-stone focus:border-brass"
          />
          <p className="mt-2 text-right text-[11px] text-stone">{notes.length}/500</p>
        </section>
      </div>

      <aside>
        <div className="border border-line bg-parchment p-6 lg:sticky lg:top-28">
          <h2 className="eyebrow border-b border-line pb-4 text-[10px] text-stone">Order total</h2>

          <div className="mt-5">
            <OrderTotals amounts={amounts} couponCode={couponCode} />
          </div>

          <div className="mt-7">
            <PayButton start={startPayment} label={`Pay ${formatPrice(total)}`} disabled={!selected || needsPhone} />
          </div>

          {!selected && (
            <p className="mt-4 border-l-2 border-wine pl-3 text-[11px] leading-relaxed text-wine">
              Choose or add a delivery address before paying.
            </p>
          )}

          <p className="mt-5 text-[11px] leading-relaxed text-stone">
            Payment is taken by Razorpay. Your artworks are held from the moment you pay and released back to the gallery if
            the payment window closes.
          </p>
          <Link href="/cart" className="rule-link mt-4 inline-block text-xs text-graphite hover:text-ink">
            Back to cart
          </Link>
        </div>
      </aside>
    </div>
  );
}
