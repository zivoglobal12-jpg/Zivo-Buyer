import Link from 'next/link';
import { NewsletterForm } from './NewsletterForm';
import { getStorefront } from '@/lib/storefront';

/** Copy, columns and legal links are edited in SELL → Storefront Content → Footer. */
export async function Footer() {
  const footer = (await getStorefront())?.content.footer;

  return (
    <footer className="w-full border-t border-line bg-parchment px-4 pb-8 pt-16 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 md:grid-cols-5">
        <div className="col-span-1 flex flex-col items-start md:col-span-2">
          <Link href="/" aria-label="Kalivo Art home">
            <span className="font-serif text-[28px] tracking-[-0.01em] text-ink">
              Kalivo<span className="text-brass">.</span>
            </span>
          </Link>
          {footer?.tagline && <p className="mt-5 max-w-sm text-sm leading-relaxed text-graphite">{footer.tagline}</p>}
          <div className="mt-7 w-full max-w-sm">
            {footer?.newsletterLabel && <p className="eyebrow mb-3 text-[10px] text-brass">{footer.newsletterLabel}</p>}
            <NewsletterForm source="site-footer" />
          </div>
        </div>

        {(footer?.columns ?? []).map((column) => (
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
        <p>
          © {new Date().getFullYear()} {footer?.copyright}
        </p>
        <div className="flex flex-wrap justify-center gap-6">
          {(footer?.legalLinks ?? []).map((link) => (
            <Link key={link.href + link.label} href={link.href} className="transition-colors hover:text-ink">
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
