import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import { getWishlist } from '@/lib/commerce';
import { requireBuyer } from '@/lib/session';
import { NOTICE, PAGE_CAPTION, PAGE_HEADER, PAGE_TITLE, PRIMARY } from '@/lib/ui';

export const metadata = { title: 'Saved artworks' };

export default async function WishlistPage() {
  await requireBuyer('/profile/wishlist');
  const artworks = await getWishlist();

  return (
    <div className="flex flex-col gap-8">
      <header className={PAGE_HEADER}>
        <p className="eyebrow text-brass">Account</p>
        <h1 className={`mt-4 ${PAGE_TITLE}`}>Saved artworks</h1>
        <p className={PAGE_CAPTION}>
          {artworks.length} piece{artworks.length === 1 ? '' : 's'} you are watching
        </p>
      </header>

      {artworks.length === 0 ? (
        <div className={`${NOTICE} py-10`}>
          <h2 className="font-serif text-[22px] text-ink">Nothing saved yet</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-graphite">
            Use the heart on any artwork to keep it here. Saved pieces stay listed even after they are sold, so you can see
            what got away.
          </p>
          <Link href="/discover" className={`${PRIMARY} mt-7 inline-block`}>
            Browse artworks
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3">
          {artworks.map((artwork) => (
            <ProductCard key={artwork._id} artwork={artwork} />
          ))}
        </div>
      )}
    </div>
  );
}
