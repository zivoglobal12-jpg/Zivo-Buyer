'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, ShoppingBag, User, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { NotificationsBell } from '@/components/NotificationsBell';
import { clientFetch } from '@/lib/client-api';
import { facetLabel } from '@/lib/format';
import type { Facets } from '@/lib/types';

const BASE_LINKS = [
  { href: '/discover?sort=recent', label: 'New arrivals' },
  { href: '/artists', label: 'Artists' },
  { href: '/about', label: 'About' },
];

export function Navbar() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState<Array<{ value: string; count: number }>>([]);
  const [scrolled, setScrolled] = useState(false);
  const { buyer, cartCount, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // The menu lists the categories that actually hold work; if the catalog read
  // fails, the base links still navigate.
  useEffect(() => {
    let cancelled = false;
    clientFetch<Facets>('/api/catalog/facets')
      .then((facets) => {
        if (!cancelled) setCategories(facets.categories.slice(0, 6));
      })
      .catch(() => setCategories([]));
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    router.push('/');
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    router.push(term ? `/search?q=${encodeURIComponent(term)}` : '/search');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-paper/95 backdrop-blur-md">
      <div
        className={`mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-4 transition-all duration-300 sm:px-6 lg:px-8 ${
          scrolled ? 'h-[60px]' : 'h-[76px]'
        }`}
      >
        <Link href="/" className="shrink-0" aria-label="Kalivo Art home">
          <span
            className={`font-serif tracking-[-0.01em] text-ink transition-all duration-300 ${
              scrolled ? 'text-[22px]' : 'text-[26px]'
            }`}
          >
            Kalivo<span className="text-brass">.</span>
          </span>
        </Link>

        <form onSubmit={submitSearch} className="hidden max-w-xl flex-1 md:block" role="search">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
              aria-hidden="true"
            />
            <label className="sr-only" htmlFor="site-search">
              Search artworks
            </label>
            <input
              id="site-search"
              name="q"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full border-b border-line-strong bg-transparent py-2 pl-8 pr-2 text-sm text-ink outline-none transition-colors placeholder:text-stone focus:border-ink"
              placeholder="Search paintings, sculptors, mediums"
            />
          </div>
        </form>

        <div className="flex shrink-0 items-center gap-5 text-ink">
          <NotificationsBell key={buyer?.email ?? 'anonymous'} />

          {buyer ? (
            <div className="flex items-center gap-3">
              <Link
                href="/profile"
                className="hidden text-sm text-ink transition-colors hover:text-brass-dark sm:block"
              >
                <span className="eyebrow mr-1.5 text-[10px] text-stone">Hi</span>
                {buyer.name.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                aria-label="Sign out"
                className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone transition-colors hover:text-ink"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Sign out</span>
              </button>
            </div>
          ) : (
            <Link href="/login" className="flex items-center gap-2 transition-colors hover:text-brass-dark">
              <span className="sr-only">Account</span>
              <User className="h-5 w-5" strokeWidth={1.4} />
              <span className="eyebrow hidden text-[10px] lg:inline">Sign in</span>
            </Link>
          )}

          <Link href="/cart" className="relative flex items-center justify-center transition-colors hover:text-brass-dark">
            <span className="sr-only">Cart{cartCount ? `, ${cartCount} items` : ''}</span>
            <ShoppingBag className="h-5 w-5" strokeWidth={1.4} />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brass px-1 text-[10px] font-bold leading-none text-paper">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      <div className="border-t border-line md:hidden">
        <form onSubmit={submitSearch} className="px-4 py-2.5" role="search">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
              aria-hidden="true"
            />
            <label className="sr-only" htmlFor="site-search-mobile">
              Search artworks
            </label>
            <input
              id="site-search-mobile"
              name="q"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full border-b border-line-strong bg-transparent py-1.5 pl-7 text-sm text-ink outline-none placeholder:text-stone focus:border-ink"
              placeholder="Search the collection"
            />
          </div>
        </form>
      </div>

      <nav aria-label="Collection" className="hidden border-t border-line md:block">
        <div className="hide-scrollbar mx-auto flex max-w-[1400px] items-center gap-8 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          {BASE_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="eyebrow whitespace-nowrap text-[10px] text-graphite transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
          {categories.length > 0 && <span className="mx-1 hidden h-3 w-px bg-line-strong lg:block" />}
          {categories.map((category) => (
            <Link
              key={category.value}
              href={`/discover?category=${encodeURIComponent(category.value)}`}
              className="eyebrow group flex whitespace-nowrap text-[10px] text-graphite transition-colors hover:text-ink"
            >
              {facetLabel(category.value)}
              <span className="ml-1.5 text-[9px] text-mist transition-colors group-hover:text-brass">
                {category.count}
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
