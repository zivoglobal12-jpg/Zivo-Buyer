'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Handshake, Heart, LayoutGrid, LogOut, MapPin, Package, Settings, User } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

/**
 * The account dropdown behind the navbar's person icon. Orders, saved artworks
 * and addresses used to be reachable only from inside /profile, so buyers could
 * not find them; this puts every account page one tap from anywhere.
 */
export function AccountMenu() {
  const { buyer, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!buyer) {
    return (
      <Link href="/login" className="flex items-center gap-2 transition-colors hover:text-brass-dark">
        <span className="sr-only">Account</span>
        <User className="h-5 w-5" strokeWidth={1.4} />
        <span className="eyebrow hidden text-[10px] lg:inline">Sign in</span>
      </Link>
    );
  }

  const links = [
    { href: '/profile/orders', label: 'My orders', icon: Package },
    { href: '/profile/wishlist', label: 'Favourites', icon: Heart, badge: buyer.savedCount },
    { href: '/profile/offers', label: 'My offers', icon: Handshake },
    { href: '/profile/addresses', label: 'Addresses', icon: MapPin, badge: buyer.addresses.length },
    { href: '/profile/settings', label: 'Account settings', icon: Settings },
    { href: '/profile', label: 'Account overview', icon: LayoutGrid },
  ];

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    toast.success('Signed out');
    router.push('/');
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="My account"
        className="flex items-center gap-1.5 transition-colors hover:text-brass-dark"
      >
        <User className="h-5 w-5" strokeWidth={1.4} />
        <span className="hidden text-sm sm:inline">{buyer.name.split(' ')[0]}</span>
        <ChevronDown className={`hidden h-3.5 w-3.5 transition-transform sm:block ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-3 w-64 border border-line bg-paper shadow-xl"
        >
          <div className="border-b border-line px-4 py-3">
            <p className="text-sm font-medium text-ink">Hi, {buyer.name.split(' ')[0]}</p>
            <p className="truncate text-xs text-stone">{buyer.email}</p>
          </div>
          <ul className="py-1">
            {links.map(({ href, label, icon: Icon, badge }) => (
              <li key={href}>
                <Link
                  href={href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-parchment ${
                    pathname === href ? 'text-brass-dark' : 'text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4 text-graphite" strokeWidth={1.5} />
                  <span className="flex-1">{label}</span>
                  {badge ? <span className="bg-linen px-1.5 text-[11px] tabular-nums text-ink">{badge}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 border-t border-line px-4 py-3 text-sm text-graphite transition-colors hover:bg-parchment hover:text-wine"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
