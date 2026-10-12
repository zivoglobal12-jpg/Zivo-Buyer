import Link from 'next/link';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  /** Destination and label for the quiet text link on the opposite edge. */
  action?: { href: string; label: string };
  /** `paper` reverses the type for the dark bands between sections. */
  tone?: 'ink' | 'paper';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  action,
  tone = 'ink',
  className = '',
}: SectionHeadingProps) {
  const centered = align === 'center';
  const isPaper = tone === 'paper';

  return (
    <div
      className={`flex gap-6 ${
        centered ? 'flex-col items-center text-center' : 'flex-col justify-between sm:flex-row sm:items-end'
      } ${className}`}
    >
      <div className={centered ? '' : 'max-w-2xl'}>
        {eyebrow && (
          <p className={`eyebrow mb-3 ${isPaper ? 'text-brass-light' : 'text-brass'}`}>{eyebrow}</p>
        )}
        <h2
          className={`font-serif text-[26px] leading-[1.15] tracking-[-0.01em] sm:text-[34px] ${
            isPaper ? 'text-paper' : 'text-ink'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p
            className={`mt-3 text-sm leading-relaxed ${
              isPaper ? 'text-paper/65' : centered ? 'mx-auto max-w-xl text-stone' : 'max-w-xl text-stone'
            }`}
          >
            {description}
          </p>
        )}
      </div>

      {action && (
        <Link
          href={action.href}
          className={`eyebrow shrink-0 whitespace-nowrap transition-colors ${
            isPaper ? 'text-paper/70 hover:text-paper' : 'text-graphite hover:text-ink'
          } ${centered ? 'self-center' : 'pb-1'}`}
        >
          {action.label} &rarr;
        </Link>
      )}
    </div>
  );
}
