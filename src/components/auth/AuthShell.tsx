import Image from 'next/image';
import Link from 'next/link';
import { getStorefront } from '@/lib/storefront';

/** Shown until the admin uploads a picture of their own. */
const FALLBACK_ART = '/auth-art.svg';

interface AuthShellProps {
  children: React.ReactNode;
}

/**
 * Split screen for sign-in and sign-up. The left panel's picture, heading and
 * text are edited in SELL → Storefront Content → Sign-in panel; images are
 * stored on Cloudinary.
 */
export async function AuthShell({ children }: AuthShellProps) {
  const auth = (await getStorefront())?.content.auth;
  const image = auth?.imageUrl || FALLBACK_ART;

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink lg:grid lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-noir lg:block">
        <Image
          src={image}
          alt=""
          fill
          priority
          unoptimized={image === FALLBACK_ART}
          sizes="50vw"
          className="animate-ken-burns object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-noir/80 via-noir/10 to-noir/30" />
        <div className="absolute inset-0 flex flex-col justify-between p-12">
          <p className="eyebrow text-paper/85">{auth?.eyebrow}</p>
          <div className="max-w-md">
            {auth?.heading && <h2 className="font-serif text-[38px] leading-[1.08] text-paper">{auth.heading}</h2>}
            {auth?.body && <p className="mt-5 text-sm leading-relaxed text-paper/70">{auth.body}</p>}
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
