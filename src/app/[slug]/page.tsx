import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { SitePageView } from '@/components/SitePageView';
import { findSitePage } from '@/lib/site';

interface SitePageProps {
  params: Promise<{ slug: string }>;
}

const SLUG_PATTERN = /^[a-z0-9-]{2,80}$/;

export async function generateMetadata({ params }: SitePageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = SLUG_PATTERN.test(slug) ? await findSitePage(slug).catch(() => null) : null;
  if (!page) return { title: 'Page not found' };

  return {
    title: page.title,
    description: (page.metaDescription || page.intro || page.subtitle || '').slice(0, 200),
  };
}

/**
 * The static, authored pages the footer links to (/faq, /returns, /terms,
 * /privacy, /advisory, …). Static route folders win over this segment, so a
 * page that needs its own UI keeps its own file.
 */
export default async function Page({ params }: SitePageProps) {
  const { slug } = await params;
  if (!SLUG_PATTERN.test(slug)) notFound();

  const page = await findSitePage(slug);
  if (!page) notFound();

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />
      <main className="flex-1 pt-6">
        <SitePageView page={page} />
      </main>
      <Footer />
    </div>
  );
}
