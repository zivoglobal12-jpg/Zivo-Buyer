import Image from 'next/image';
import Link from 'next/link';

interface AuthShellProps {
  heading: string;
  children: React.ReactNode;
}

/**
 * Split screen for sign-in and sign-up. The left panel is a fixed, house-made
 * painting rather than the newest listing, so the first impression never
 * depends on whatever photo a seller uploaded last.
 */
export function AuthShell({ heading, children }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink lg:grid lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-noir lg:block">
        <Image
          src="/auth-art.svg"
          alt="Abstract landscape painting in ochre, terracotta and deep green"
          fill
          priority
          unoptimized
          sizes="50vw"
          className="animate-ken-burns object-cover"
        />
        <div className="absolute inset-0 flex flex-col justify-between p-12">
          <p className="eyebrow text-paper/85">Kalivo Art</p>
          <div className="max-w-md">
            <h2 className="font-serif text-[38px] leading-[1.08] text-paper">{heading}</h2>
            <p className="mt-5 text-sm leading-relaxed text-paper/70">
              Originals only, reviewed before they are listed, priced by the artist who made them. Nothing here is a
              print, and nothing is duplicated for a second buyer.
            </p>
            <Link href="/discover" className="rule-link mt-6 inline-block text-sm text-paper/80 hover:text-paper">
              Browse the collection
            </Link>
          </div>
        </div>
      </aside>

      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-8 lg:px-12">
        <div className="w-full max-w-[400px]">{children}</div>
      </main>
    </div>
  );
}
