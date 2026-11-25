'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie } from 'lucide-react';

const KEY = 'kalivo_cookie_consent';
type Choice = 'all' | 'essential';

/** Reads the visitor's cookie choice (null until they choose). */
export function readCookieConsent(): Choice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'all' || v === 'essential' ? v : null;
  } catch {
    return null;
  }
}

/**
 * Cookie notice. HandiMade only needs essential cookies (sign-in, cart); the
 * choice is remembered on this device. Sits above the phone tab bar.
 */
export function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Shown after the page settles so it never competes with the first paint.
    const t = setTimeout(() => setShow(readCookieConsent() === null), 800);
    return () => clearTimeout(t);
  }, []);

  const choose = (choice: Choice) => {
    try {
      localStorage.setItem(KEY, choice);
    } catch {
      /* storage blocked: just hide for this visit */
    }
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      role="region"
      aria-label="Cookie notice"
      className="fixed inset-x-3 bottom-[calc(70px+env(safe-area-inset-bottom))] z-[65] animate-rise border border-line-strong bg-paper p-4 shadow-lift sm:inset-x-auto sm:right-6 sm:max-w-sm md:bottom-6"
    >
      <div className="flex gap-3">
        <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-brass" strokeWidth={1.4} />
        <div>
          <p className="font-serif text-lg text-ink">We use cookies</p>
          <p className="mt-1 text-[13px] leading-relaxed text-graphite">
            Essential cookies keep you signed in and remember your cart. With your consent we also use them to understand which works people love.{' '}
            <Link href="/privacy" className="rule-link text-ink">
              Privacy policy
            </Link>
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => choose('essential')}
          className="border border-line-strong py-2.5 text-[11px] uppercase tracking-[0.14em] text-graphite transition-colors hover:border-ink hover:text-ink"
        >
          Essential only
        </button>
        <button
          type="button"
          onClick={() => choose('all')}
          className="bg-ink py-2.5 text-[11px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-brass-dark"
        >
          Accept all
        </button>
      </div>
    </div>
  );
}
