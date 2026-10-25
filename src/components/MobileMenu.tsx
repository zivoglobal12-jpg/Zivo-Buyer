'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { facetLabel } from '@/lib/format';

interface MobileMenuProps {
  navLinks: Array<{ href: string; label: string }>;
  categories: Array<{ value: string; count: number }>;
}

const ACCOUNT_LINKS = [
  { href: '/profile/orders', label: 'Orders & tracking' },
  { href: '/profile/offers', label: 'My offers' },
  { href: '/profile/wishlist', label: 'Saved works' },
  { href: '/profile/addresses', label: 'Addresses' },
  { href: '/profile/settings', label: 'Account settings' },
];

const HELP_LINKS = [
  { href: '/faq', label: 'Buyer FAQ' },
  { href: '/returns', label: 'Returns & refunds' },
  { href: '/contact', label: 'Contact a curator' },
  { href: '/about', label: 'About Kalivo' },
  { href: '/editorial', label: 'Journal' },
  { href: '/terms', label: 'Terms of service' },
  { href: '/privacy', label: 'Privacy policy' },
];

/** Full-screen menu for phones: collection links, categories, account and help. */
export function MobileMenu({ navLinks, categories }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { buyer } = useAuth();

  // Close when the page changes, and stop the page behind from scrolling.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="-ml-1 flex h-10 w-10 items-center justify-center text-ink md:hidden"
        aria-label="Open menu"
        aria-expanded={open}
      >
        <Menu className="h-5 w-5" strokeWidth={1.5} />
      </button>

      {/* Rendered into <body>: the sticky header blurs its backdrop, which would trap a fixed child inside it. */}
      {open && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[70] flex flex-col bg-paper md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex h-[64px] items-center justify-between border-b border-line px-4 pt-[env(safe-area-inset-top)]">
            <Link href="/" className="font-serif text-[24px] tracking-[-0.01em] text-ink" onClick={() => setOpen(false)}>
              Kalivo<span className="text-brass">.</span>
            </Link>
            <button type="button" onClick={() => setOpen(false)} className="flex h-10 w-10 items-center justify-center" aria-label="Close menu">
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-6">
            <Link
              href="/discover"
              className="flex items-center justify-between bg-ink px-5 py-4 text-paper"
              onClick={() => setOpen(false)}
            >
              <span>
                <span className="eyebrow block text-[10px] text-brass-light">The collection</span>
                <span className="font-serif text-xl">Browse every original</span>
              </span>
              <ArrowRight className="h-5 w-5" strokeWidth={1.4} />
            </Link>

            {navLinks.length > 0 && (
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="flex items-center justify-between py-4 font-serif text-lg text-ink">
                      {link.label}
                      <ArrowRight className="h-4 w-4 text-stone" strokeWidth={1.4} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {categories.length > 0 && (
              <section className="mt-8">
                <p className="eyebrow text-[10px] text-brass">Shop by category</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <Link
                      key={category.value}
                      href={`/discover?category=${encodeURIComponent(category.value)}`}
                      className="border border-line-strong px-3.5 py-2 text-sm text-graphite"
                    >
                      {facetLabel(category.value)} <span className="text-mist">{category.count}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-8">
              <p className="eyebrow text-[10px] text-brass">{buyer ? `Hello, ${buyer.name.split(' ')[0]}` : 'Your account'}</p>
              {buyer ? (
                <ul className="mt-3 space-y-3 text-[15px] text-graphite">
                  {ACCOUNT_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="hover:text-ink">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link href="/login" className="border border-ink py-3 text-center text-xs uppercase tracking-[0.16em] text-ink">
                    Sign in
                  </Link>
                  <Link href="/signup" className="bg-ink py-3 text-center text-xs uppercase tracking-[0.16em] text-paper">
                    Create account
                  </Link>
                </div>
              )}
            </section>

            <section className="mt-8">
              <p className="eyebrow text-[10px] text-brass">Help</p>
              <ul className="mt-3 space-y-3 text-[15px] text-graphite">
                {HELP_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="hover:text-ink">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </nav>
        </div>,
        document.body
      )}
    </>
  );
}
