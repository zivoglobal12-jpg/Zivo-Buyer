import { formatPrice } from '@/lib/format';
import type { Amounts } from '@/lib/types';

/**
 * The money block, rendered the same way in the cart, at checkout, on the order
 * and on the invoice confirmation. Shipping is complimentary because that is
 * what the product page promises, and a tax line is only shown when the backend
 * actually computed one — an invented zero-rate figure would mislead.
 */
export function OrderTotals({ amounts, couponCode }: { amounts: Amounts; couponCode?: string }) {
  const rows = [
    { label: 'Subtotal', value: formatPrice(amounts.subtotalUsd) },
    ...(amounts.discountUsd
      ? [{ label: couponCode ? `Coupon (${couponCode})` : 'Negotiated discount', value: `−${formatPrice(amounts.discountUsd)}` }]
      : []),
    {
      label: 'Insured shipping',
      value: amounts.shippingUsd ? formatPrice(amounts.shippingUsd) : 'Complimentary',
    },
    ...(amounts.taxUsd ? [{ label: 'Tax', value: formatPrice(amounts.taxUsd) }] : []),
  ];

  return (
    <div className="flex flex-col gap-3">
      {rows.map((row) => (
        <div key={row.label} className="flex items-baseline justify-between text-sm text-graphite">
          <span>{row.label}</span>
          <span className="text-ink tabular-nums">{row.value}</span>
        </div>
      ))}

      <div className="mt-1 flex items-baseline justify-between border-t border-line pt-4">
        <span className="eyebrow text-[10px] text-ink">Total</span>
        <span className="font-serif text-[26px] leading-none tabular-nums text-ink">
          {formatPrice(amounts.totalUsd)}
        </span>
      </div>

      {amounts.currency && typeof amounts.chargeMinor === 'number' && amounts.chargeMinor > 0 && (
        <p className="text-[11px] leading-relaxed text-stone">
          Charged as {(amounts.chargeMinor / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })} {amounts.currency}
          {amounts.fxRate ? ` at ${amounts.fxRate} per US dollar` : ''}.
        </p>
      )}
    </div>
  );
}
