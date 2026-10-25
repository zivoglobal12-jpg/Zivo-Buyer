'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Home, LayoutGrid, Search, ShoppingBag } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const HIDE_ON = ['/checkout', '/login', '/signup', '/forgot-password'];

/** App-style bottom navigation on phones; sits above the home indicator. */
export function MobileTabBar() {
  const pathname = usePathname() || '/';
  const { buyer, cartCount } = useAuth();
  if (HIDE_ON.some((p) => pathname.startsWith(p))) return null;

  const tabs = [
    { href: '/', label: 'Home', icon: Home, active: pathname === '/' },
    { href: '/discover', label: 'Shop', icon: LayoutGrid, active: pathname.startsWith('/discover') || pathname.startsWith('/product') },
    { href: '/search', label: 'Search', icon: Search, active: pathname.startsWith('/search') },
    { href: '/profile/wishlist', label: 'Saved', icon: Heart, active: pathname.startsWith('/profile/wishlist'), badge: buyer?.savedCount || 0 },
    { href: '/cart', label: 'Cart', icon: ShoppingBag, active: pathname.startsWith('/cart'), badge: cartCount },
  ];

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-5">
        {tabs.map(({ href, label, icon: Icon, active, badge }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`relative flex h-[58px] flex-col items-center justify-center gap-1 text-[10px] tracking-wide transition-colors ${
                active ? 'text-ink' : 'text-stone'
              }`}
            >
              {active && <span className="absolute top-0 h-[2px] w-8 bg-brass" />}
              <span className="relative">
                <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 1.8 : 1.4} />
                {badge ? (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brass px-1 text-[9px] font-bold leading-none text-paper">
                    {badge > 99 ? '99+' : badge}
                  </span>
                ) : null}
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
