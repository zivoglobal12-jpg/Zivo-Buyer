import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ArtworkImage } from '@/components/ArtworkImage';
import { isUsableImage } from '@/lib/media';
import { getArticles } from '@/lib/site';
import { formatDate } from '@/lib/format';

export const metadata: Metadata = {
  title: 'The Journal',
  description: 'Notes on buying originals: how listings are read, how offers work, how a piece is reviewed.',
};

export default async function EditorialPage() {
  const { items } = await getArticles(24);
  const [lead, ...rest] = items;
  const leadHasCover = lead ? isUsableImage(lead.coverImageUrl) : false;

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
      <Navbar />

      <main className="flex-1 pt-10 sm:pt-14">
        <div className="mx-auto max-w-[1400px] px-4 pb-24 sm:px-6 lg:px-8">
          <header className="border-b border-line pb-10">
            <p className="eyebrow text-brass">The HandiMade Journal</p>
            <h1 className="mt-4 max-w-3xl font-serif text-[36px] leading-[1.08] tracking-[-0.015em] text-ink sm:text-[52px]">
              How buying an original actually works
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-graphite">
              Written by the team that reviews every listing — no market forecasts, no art-school jargon.
            </p>
          </header>

          {items.length === 0 ? (
            <p className="mt-16 border border-line bg-parchment p-8 text-sm leading-relaxed text-graphite">
              Nothing published yet. Pieces are written between reviews — the catalog is where the action is.
              <Link href="/discover" className="rule-link ml-2 text-ink">
                Browse the collection
              </Link>
            </p>
          ) : (
            <>
              <Link
                href={`/editorial/${lead.slug}`}
                className={`group mt-12 gap-8 ${leadHasCover ? 'grid grid-cols-1 lg:grid-cols-5' : 'block'}`}
              >
                {leadHasCover && (
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-parchment lg:col-span-3 lg:aspect-[4/3]">
                    <ArtworkImage
                      src={lead.coverImageUrl}
                      alt={lead.title}
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                  </div>
                )}
                <div
                  className={`flex flex-col justify-center ${
                    leadHasCover ? 'lg:col-span-2' : 'max-w-3xl border-l-2 border-line-strong pl-6 sm:pl-8'
                  }`}
                >
                  <p className="eyebrow text-brass">
                    {lead.category}
                    {lead.publishedAt && <span className="ml-3 text-stone">{formatDate(lead.publishedAt)}</span>}
                  </p>
                  <h2 className="mt-4 font-serif text-[28px] leading-[1.15] tracking-[-0.01em] text-ink sm:text-[38px]">
                    {lead.title}
                  </h2>
                  {lead.excerpt && (
                    <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-graphite">{lead.excerpt}</p>
                  )}
                  <span className="eyebrow mt-6 inline-block text-graphite transition-colors group-hover:text-ink">
                    Read the note &rarr;
                  </span>
                </div>
              </Link>

              {rest.length > 0 && (
                <div className="mt-16 divide-y divide-line border-t border-line">
                  {rest.map((article) => (
                    <Link
                      key={article.id}
                      href={`/editorial/${article.slug}`}
                      className="group grid grid-cols-1 gap-4 py-8 sm:grid-cols-12 sm:gap-8"
                    >
                      <div className="sm:col-span-2">
                        <p className="eyebrow text-[10px] text-brass">{article.category}</p>
                        {article.publishedAt && (
                          <p className="mt-2 text-xs text-stone">{formatDate(article.publishedAt)}</p>
                        )}
                      </div>
                      <div className="sm:col-span-7">
                        <h3 className="font-serif text-[20px] leading-snug text-ink sm:text-[24px]">{article.title}</h3>
                        {article.excerpt && (
                          <p className="mt-2.5 text-sm leading-relaxed text-graphite">{article.excerpt}</p>
                        )}
                      </div>
                      <div className="flex items-start justify-start sm:col-span-3 sm:justify-end">
                        <span className="eyebrow text-[10px] text-stone transition-colors group-hover:text-ink">
                          Read &rarr;
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
