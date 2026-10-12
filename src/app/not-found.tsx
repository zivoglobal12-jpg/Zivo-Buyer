import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow text-brass">404</p>
      <h1 className="mt-5 font-serif text-[34px] leading-tight text-ink sm:text-[42px]">Nothing hangs here</h1>
      <p className="mt-4 text-sm leading-relaxed text-graphite">
        The page or artwork you were looking for is not part of the collection.
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-5">
        <Link
          href="/discover"
          className="eyebrow bg-ink px-6 py-3 text-[10px] text-paper transition-colors hover:bg-brass-dark"
        >
          Browse the collection
        </Link>
        <Link href="/" className="eyebrow rule-link text-[10px] text-graphite hover:text-ink">
          Home
        </Link>
      </div>
    </div>
  );
}
