import { AddressesManager } from '@/components/account/AddressesManager';
import { requireBuyer } from '@/lib/session';

export const metadata = { title: 'Delivery addresses' };

export default async function AddressesPage() {
  const buyer = await requireBuyer('/profile/addresses');
  return <AddressesManager initial={buyer.addresses} />;
}
