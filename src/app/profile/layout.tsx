import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AccountNav, type AccountTab } from '@/components/account/AccountNav';
import { isOpenOffer, listOffers } from '@/lib/offers';
import { requireBuyer } from '@/lib/session';
import type { BuyerProfile } from '@/lib/types';

export const metadata = { title: 'My account' };

function buildTabs(buyer: BuyerProfile, openOffers: number): AccountTab[] {
  return [
    { href: '/profile', label: 'Overview' },
    { href: '/profile/orders', label: 'My orders' },
    { href: '/profile/offers', label: 'My offers', badge: openOffers },
    { href: '/profile/wishlist', label: 'Saved artworks', badge: buyer.savedCount },
    { href: '/profile/addresses', label: 'Delivery addresses', badge: buyer.addresses.length },
    { href: '/profile/settings', label: 'Account settings' },
  ];
}

/**
 * One shell for every account page so the sidebar, sign-out and the guard live in
 * a single place. Pages only render their own column.
 */
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const buyer = await requireBuyer('/profile');
  const offers = await listOffers();

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">
          <div className="lg:sticky lg:top-28">
            <AccountNav tabs={buildTabs(buyer, offers.filter(isOpenOffer).length)} />
          </div>
          <div className="min-w-0">{children}</div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
