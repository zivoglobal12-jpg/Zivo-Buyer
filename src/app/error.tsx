'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow text-brass">HandiMade</p>
      <h1 className="mt-5 font-serif text-[30px] leading-tight text-ink">This page could not be loaded</h1>
      <p className="mt-4 text-sm leading-relaxed text-graphite">
        {error.message || 'Something went wrong while talking to the gallery service.'}
      </p>
      {error.digest && (
        <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-stone">Reference {error.digest}</p>
      )}
      <div className="mt-9 flex items-center gap-5">
        <button
          onClick={() => retry()}
          className="eyebrow bg-ink px-6 py-3 text-[10px] text-paper transition-colors hover:bg-brass-dark"
        >
          Try again
        </button>
        <Link href="/" className="eyebrow rule-link text-[10px] text-graphite hover:text-ink">
          Back to gallery
        </Link>
      </div>
    </div>
  );
}
