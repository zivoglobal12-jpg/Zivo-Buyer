'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { AddressForm, draftFromAddress, type AddressDraft } from '@/components/account/AddressForm';
import { clientFetch, describeClientError } from '@/lib/client-api';
import { DANGER_LINK, ERROR_BAND, PAGE_CAPTION, PAGE_HEADER, PAGE_TITLE, PANEL, SECONDARY, TEXT_LINK } from '@/lib/ui';
import type { Address } from '@/lib/types';

/**
 * Full CRUD over the addresses checkout offers as delivery options. After every
 * write the list is re-read from the backend, because promoting one address to
 * default silently demotes the others and the UI must not pretend otherwise.
 */
export function AddressesManager({ initial }: { initial: Address[] }) {
  const [addresses, setAddresses] = useState<Address[]>(initial);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = async () => {
    const fresh = await clientFetch<Address[]>('/api/buyer/addresses');
    setAddresses(fresh ?? []);
  };

  const run = async (action: () => Promise<unknown>, successMessage: string) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      await reload();
      toast.success(successMessage);
      return true;
    } catch (cause) {
      setError(describeClientError(cause));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const createAddress = async (draft: AddressDraft) => {
    await clientFetch<Address>('/api/buyer/addresses', { method: 'POST', body: draft });
    await reload();
    setAdding(false);
  };

  const updateAddress = async (addressId: string, draft: AddressDraft) => {
    await clientFetch<Address>(`/api/buyer/addresses/${encodeURIComponent(addressId)}`, {
      method: 'PUT',
      body: draft,
    });
    await reload();
    setEditingId(null);
  };

  return (
    <div className="flex flex-col gap-8">
      <header className={PAGE_HEADER}>
        <p className="eyebrow text-brass">Account</p>
        <h1 className={`mt-4 ${PAGE_TITLE}`}>Delivery addresses</h1>
        <p className={PAGE_CAPTION}>Checkout offers the address marked default.</p>
      </header>

      {error && (
        <p role="alert" className={ERROR_BAND}>
          {error}
        </p>
      )}

      {addresses.length === 0 && !adding && (
        <div className="border border-line bg-parchment p-8 text-center">
          <p className="text-sm leading-relaxed text-graphite">
            You have no saved address yet, so checkout would ask you for one before it let you pay.
          </p>
        </div>
      )}

      <ul className="flex flex-col gap-4">
        {addresses.map((address) => {
          const isEditing = editingId === address._id;
          return (
            <li key={address._id} className={PANEL}>
              <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                <p className="eyebrow flex flex-wrap items-center gap-2 text-[10px] text-stone">
                  {address.label || 'Address'}
                  {address.isDefaultShipping && (
                    <span className="border border-ink px-2 py-0.5 text-[9px] text-ink">Default</span>
                  )}
                </p>
                {!isEditing && (
                  <div className="flex flex-wrap items-center gap-4">
                    {address.isDefaultShipping ? (
                      <span className="eyebrow text-[9px] text-brass-dark">Used at checkout</span>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void run(
                            () => clientFetch(`/api/buyer/addresses/${encodeURIComponent(address._id)}/default`, { method: 'PUT' }),
                            'Default delivery address updated'
                          )
                        }
                        className={`${TEXT_LINK} disabled:opacity-50`}
                      >
                        Set as default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(address._id);
                        setConfirmDeleteId(null);
                      }}
                      className={TEXT_LINK}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(confirmDeleteId === address._id ? null : address._id)}
                      className={DANGER_LINK}
                    >
                      {confirmDeleteId === address._id ? 'Never mind' : 'Remove'}
                    </button>
                  </div>
                )}
              </div>

              {isEditing ? (
                <AddressForm
                  initial={draftFromAddress(address)}
                  submitLabel="Save changes"
                  onSubmit={(draft) => updateAddress(address._id, draft)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <>
                  <div className="flex flex-col gap-0.5 text-sm">
                    <span className="text-ink">
                      {address.recipient}
                      {address.phone ? ` · ${address.phone}` : ''}
                    </span>
                    <span className="text-graphite">{[address.line1, address.line2].filter(Boolean).join(', ')}</span>
                    <span className="text-graphite">
                      {[address.city, address.state, address.postalCode, (!address.country || address.country === 'India') ? 'United States' : address.country].filter(Boolean).join(', ')}
                    </span>
                  </div>

                  {confirmDeleteId === address._id && (
                    <div className="mt-4 border-l-2 border-wine bg-parchment p-4">
                      <p className="text-xs leading-relaxed text-wine">
                        Remove this address? Orders already placed keep their recorded delivery address, but checkout will
                        need another one.
                      </p>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void run(async () => {
                            await clientFetch(`/api/buyer/addresses/${encodeURIComponent(address._id)}`, { method: 'DELETE' });
                            setConfirmDeleteId(null);
                          }, 'Address removed')
                        }
                        className="mt-3 border border-wine/40 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-wine transition-colors hover:bg-wine hover:text-paper disabled:opacity-50"
                      >
                        {busy ? 'Removing…' : 'Confirm remove'}
                      </button>
                    </div>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>

      {adding ? (
        <div className={PANEL}>
          <h2 className="eyebrow mb-4 text-[10px] text-stone">New address</h2>
          <AddressForm
            initial={{ isDefaultShipping: addresses.length === 0 }}
            submitLabel="Add address"
            onSubmit={createAddress}
            onCancel={() => setAdding(false)}
          />
        </div>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className={`${SECONDARY} self-start`}>
          Add another address
        </button>
      )}
    </div>
  );
}
