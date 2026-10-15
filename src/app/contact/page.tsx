import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Ask about a work on the wall, an offer, a commission, or listing your own practice on Kalivo.',
};

const ROUTES = [
  { href: '/faq', label: 'Buyer FAQ', detail: 'Shipping, condition reports, certificates and payment.' },
  { href: '/returns', label: 'Returns & refunds', detail: 'The 14-day window and how a return is arranged.' },
  { href: '/advisory', label: 'Art advisory', detail: 'Curated shortlists for a specific room or budget.' },
  { href: '/sell-with-us', label: 'Sell your work', detail: 'How artists are reviewed and listed.' },
];

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />

      <main className="flex-1 pt-10 sm:pt-14">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-14 px-4 pb-24 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div className="lg:col-span-2">
            <p className="eyebrow text-brass">Talk to us</p>
            <h1 className="mt-4 max-w-2xl font-serif text-[36px] leading-[1.08] tracking-[-0.015em] text-ink sm:text-[48px]">
              Send a note to the studio
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-graphite">
              Questions about a piece, its condition, delivery to your address, or a room you are trying to finish —
              write it here and a curator picks it up.
            </p>

            <div className="mt-10 max-w-2xl">
              <ContactForm initialTopic={topic} />
            </div>
          </div>

          <aside className="lg:col-span-1">
            <div className="border-t border-line-strong pt-6">
              <h2 className="eyebrow text-graphite">Likely faster than a message</h2>
              <ul className="mt-6 space-y-6">
                {ROUTES.map((route) => (
                  <li key={route.href}>
                    <Link href={route.href} className="group block">
                      <span className="rule-link font-serif text-[17px] text-ink">{route.label}</span>
                      <span className="mt-1.5 block text-sm leading-relaxed text-stone">{route.detail}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
