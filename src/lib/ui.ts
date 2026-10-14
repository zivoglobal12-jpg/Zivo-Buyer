/**
 * Shared class strings for the account, checkout and catalog surfaces, so the
 * same button, panel and label read identically wherever they appear.
 */

export const PAGE_HEADER = 'border-b border-line pb-6';
export const PAGE_TITLE = 'font-serif text-[30px] leading-[1.1] tracking-[-0.015em] text-ink sm:text-[34px]';
export const PAGE_CAPTION = 'mt-3 text-sm leading-relaxed text-graphite';

export const SECTION_TITLE = 'eyebrow border-b border-line pb-3 text-[10px] text-stone';
export const PANEL = 'border border-line bg-paper p-5';
export const NOTICE = 'border border-line bg-parchment p-8 text-center';

export const PRIMARY =
  'bg-ink px-6 py-3 text-xs uppercase tracking-[0.18em] text-paper transition-colors hover:bg-brass-dark disabled:cursor-not-allowed disabled:bg-mist disabled:text-paper';
export const SECONDARY =
  'border border-line-strong px-6 py-3 text-xs uppercase tracking-[0.18em] text-graphite transition-colors hover:border-ink hover:text-ink';
export const DANGER =
  'border border-wine/40 px-6 py-3 text-xs uppercase tracking-[0.18em] text-wine transition-colors hover:bg-wine hover:text-paper disabled:cursor-not-allowed disabled:opacity-50';

export const TEXT_LINK = 'rule-link text-xs text-graphite transition-colors hover:text-ink';
export const DANGER_LINK = 'rule-link text-xs text-graphite transition-colors hover:text-wine';

export const FIELD =
  'w-full border border-line-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-stone focus:border-brass';
export const ERROR_BAND = 'border-l-2 border-wine bg-parchment p-3 text-sm leading-relaxed text-wine';
export const WARN_BAND = 'border-l-2 border-brass bg-parchment p-3 text-sm leading-relaxed text-brass-dark';

/**
 * Artwork listings flow as a masonry wall: cards keep each piece's own shape, so
 * neighbouring columns stagger (one tall, one short) instead of lining up in rows.
 */
export const ARTWORK_MASONRY =
  'columns-2 gap-x-3 sm:gap-x-6 lg:columns-3 xl:columns-4 [&>*]:mb-7 sm:[&>*]:mb-10 [&>*]:break-inside-avoid';
