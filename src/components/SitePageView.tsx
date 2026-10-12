import { Plus } from 'lucide-react';
import type { SiteBlock, SitePage } from '@/lib/types';

function ItemList({ block, items }: { block: SiteBlock; items: NonNullable<SiteBlock['items']> }) {
  if (block.type === 'faq') {
    return (
      <div className="mt-5 divide-y divide-line border-y border-line">
        {items.map((item, i) => (
          <details key={i} className="group py-4">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-sm font-medium text-ink marker:content-none">
              <span>{item.label}</span>
              <Plus className="mt-0.5 h-4 w-4 shrink-0 text-stone transition-transform duration-200 group-open:rotate-45 group-open:text-brass" />
            </summary>
            {item.detail && <p className="mt-3 text-sm leading-relaxed text-graphite">{item.detail}</p>}
          </details>
        ))}
      </div>
    );
  }

  if (block.type === 'steps') {
    return (
      <ol className="mt-5 space-y-5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-4">
            <span className="eyebrow mt-1 h-6 w-6 shrink-0 border border-line-strong bg-parchment text-center leading-6 text-brass">
              {i + 1}
            </span>
            <div>
              {item.label && <p className="text-sm font-medium text-ink">{item.label}</p>}
              {item.detail && <p className="mt-1 text-sm leading-relaxed text-graphite">{item.detail}</p>}
            </div>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ul className="mt-5 space-y-3.5">
      {items.map((item, i) => (
        <li key={i} className="border-l border-line-strong pl-4">
          {item.label && <p className="text-sm font-medium text-ink">{item.label}</p>}
          {item.detail && <p className="mt-1 text-sm leading-relaxed text-graphite">{item.detail}</p>}
        </li>
      ))}
    </ul>
  );
}

/**
 * A block carries heading, body and items independently — an author may put a
 * paragraph or a step list under a heading, so all three are rendered.
 */
function Block({ block }: { block: SiteBlock }) {
  const items = (block.items ?? []).filter((item) => item.label || item.detail);
  const title = block.type === 'paragraph' ? '' : block.heading || '';
  const body = block.type === 'paragraph' ? block.body || block.heading || '' : block.body || '';

  if (!title && !body && items.length === 0) return null;

  return (
    <>
      {title && (
        <h2 className="mt-12 font-serif text-[22px] leading-tight tracking-[-0.01em] text-ink first:mt-0 sm:text-[26px]">
          {title}
        </h2>
      )}
      {body && (
        <p className={`text-[15px] leading-[1.75] text-graphite ${title ? 'mt-4' : 'mt-5'}`}>{body}</p>
      )}
      {items.length > 0 && <ItemList block={block} items={items} />}
    </>
  );
}

/**
 * Renders a page authored in SELL. Blocks are plain text, so nothing here
 * touches dangerouslySetInnerHTML.
 */
export function SitePageView({ page }: { page: SitePage }) {
  const blocks = page.blocks ?? [];
  const updated = page.updatedAt ? new Date(page.updatedAt) : null;

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        {page.subtitle && <p className="eyebrow text-brass">{page.subtitle}</p>}
        <h1 className="mt-4 font-serif text-[34px] leading-[1.08] tracking-[-0.015em] text-ink sm:text-[46px]">
          {page.title}
        </h1>
        {page.intro && (
          <p className="mt-6 border-l-2 border-brass pl-5 text-[17px] leading-relaxed text-ink">{page.intro}</p>
        )}

        <div className="mt-10">
          {blocks.map((block, index) => (
            <Block key={index} block={block} />
          ))}
        </div>

        {updated && !Number.isNaN(updated.getTime()) && (
          <p className="mt-14 border-t border-line pt-4 text-xs text-stone">
            Last updated {updated.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        )}
      </div>
    </div>
  );
}
