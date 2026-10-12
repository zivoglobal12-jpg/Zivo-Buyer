import Link from 'next/link';
import { NewsletterForm } from './NewsletterForm';

const COLUMNS: Array<{ heading: string; links: Array<{ label: string; href: string }> }> = [
  {
    heading: 'For buyers',
    links: [
      { label: 'Art advisory', href: '/advisory' },
      { label: 'Buyer FAQ', href: '/faq' },
      { label: 'Return policy', href: '/returns' },
      { label: 'Trade program', href: '/trade' },
    ],
  },
  {
    heading: 'For artists',
    links: [
      { label: 'Why sell', href: '/sell-with-us' },
      { label: 'Artist handbook', href: '/handbook' },
    ],
  },
  {
    heading: 'About us',
    links: [
      { label: 'About Kalivo Art', href: '/about' },
      { label: 'The journal', href: '/editorial' },
      { label: 'Careers', href: '/careers' },
      { label: 'Contact us', href: '/contact' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="w-full border-t border-line bg-parchment px-4 pb-8 pt-16 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 md:grid-cols-5">
        <div className="col-span-1 flex flex-col items-start md:col-span-2">
          <Link href="/" aria-label="Kalivo Art home">
            <span className="font-serif text-[28px] tracking-[-0.01em] text-ink">
              Kalivo<span className="text-brass">.</span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-graphite">
            Curated originals from emerging and established artists worldwide. Every piece is reviewed by our
            curatorial team and ships with a certificate of authenticity.
          </p>
          <div className="mt-7 w-full max-w-sm">
            <p className="eyebrow mb-3 text-[10px] text-brass">Collector list</p>
            <NewsletterForm source="site-footer" />
          </div>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.heading}>
            <h2 className="eyebrow mb-5 text-[10px] text-brass">{column.heading}</h2>
            <ul className="space-y-3.5 text-sm text-graphite">
              {column.links.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className="transition-colors hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-14 flex max-w-[1400px] flex-col items-center justify-between gap-4 border-t border-line-strong pt-6 text-xs text-stone md:flex-row">
        <p>© {new Date().getFullYear()} Kalivo Art. All rights reserved.</p>
        <div className="flex flex-wrap justify-center gap-6">
          <Link href="/terms" className="transition-colors hover:text-ink">
            Terms of service
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-ink">
            Privacy policy
          </Link>
          <Link href="/copyright" className="transition-colors hover:text-ink">
            Copyright policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
