'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/** Appears after scrolling down a long page; desktop only (phones have the tab bar). */
export function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 900);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!show) return null;
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-6 left-6 z-40 hidden h-11 w-11 animate-fade items-center justify-center border border-line-strong bg-paper text-ink shadow-frame transition-colors hover:bg-ink hover:text-paper md:flex"
      aria-label="Back to top"
    >
      <ArrowUp className="h-4 w-4" strokeWidth={1.5} />
    </button>
  );
}
