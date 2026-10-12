import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ArtworkImage } from '@/components/ArtworkImage';
import { isUsableImage } from '@/lib/media';
import { findArticle, paragraphsOf } from '@/lib/site';
import { formatDate } from '@/lib/format';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

const SLUG_PATTERN = /^[a-z0-9-]{2,100}$/;

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = SLUG_PATTERN.test(slug) ? await findArticle(slug).catch(() => null) : null;
  if (!article) return { title: 'Article not found' };

  return {
    title: article.title,
    description: (article.excerpt || article.title).slice(0, 200),
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  if (!SLUG_PATTERN.test(slug)) notFound();

  const article = await findArticle(slug);
  if (!article) notFound();

  const paragraphs = paragraphsOf(article.body || '');

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />

      <main className="flex-1 pt-8 sm:pt-12">
        <article className="mx-auto max-w-[1400px] px-4 pb-24 sm:px-6 lg:px-8">
          <Link
            href="/editorial"
            className="eyebrow inline-flex items-center gap-2 text-[10px] text-graphite transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> The Journal
          </Link>

          <header className="mx-auto mt-8 max-w-3xl">
            <p className="eyebrow text-brass">{article.category}</p>
            <h1 className="mt-4 font-serif text-[34px] leading-[1.1] tracking-[-0.015em] text-ink sm:text-[46px]">
              {article.title}
            </h1>
            <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone">
              {article.author && <span>{article.author}</span>}
              {article.publishedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{formatDate(article.publishedAt)}</span>
                </>
              )}
            </p>
            {article.excerpt && (
              <p className="mt-7 border-l-2 border-brass pl-5 text-[17px] leading-relaxed text-ink">
                {article.excerpt}
              </p>
            )}
          </header>

          {isUsableImage(article.coverImageUrl) && (
            <div className="relative mx-auto mt-12 aspect-[16/9] w-full max-w-4xl overflow-hidden bg-parchment">
              <ArtworkImage src={article.coverImageUrl} alt={article.title} sizes="(max-width: 896px) 100vw, 896px" />
            </div>
          )}

          <div className="mx-auto mt-12 max-w-3xl space-y-6">
            {paragraphs.length === 0 ? (
              <p className="text-[15px] leading-relaxed text-graphite">
                This note is drafted but the body is not written yet.
                <Link href="/discover" className="rule-link ml-2 text-ink">
                  Browse the collection in the meantime
                </Link>
                .
              </p>
            ) : (
              paragraphs.map((text, index) => (
                <p key={index} className="text-[16px] leading-[1.8] text-graphite">
                  {text}
                </p>
              ))
            )}
          </div>

          <div className="mx-auto mt-16 max-w-3xl border-t border-line pt-8">
            <p className="eyebrow text-[10px] text-graphite">Next</p>
            <div className="mt-4 flex flex-wrap gap-6 text-sm">
              <Link href="/discover" className="rule-link text-ink">
                Browse originals
              </Link>
              <Link href="/faq" className="rule-link text-ink">
                Buyer FAQ
              </Link>
              <Link href="/contact" className="rule-link text-ink">
                Ask a curator
              </Link>
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
