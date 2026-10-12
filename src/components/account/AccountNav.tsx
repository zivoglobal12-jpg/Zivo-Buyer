'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

export interface AccountTab {
  href: string;
  label: string;
  badge?: number;
}

/**
 * The account navigation is real routes, not query-string tabs, so a page can be
 * shared, bookmarked and rendered entirely on the server.
 */
export function AccountNav({ tabs }: { tabs: AccountTab[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { buyer, logout } = useAuth();

  const isActive = (href: string) => (href === '/profile' ? pathname === href : pathname.startsWith(href));

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    router.push('/');
  };

  return (
    <nav aria-label="Account" className="border border-line bg-paper">
      <ul className="flex flex-col">
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link
              href={tab.href}
              aria-current={isActive(tab.href) ? 'page' : undefined}
              className={`flex items-center justify-between gap-3 border-l-2 px-5 py-3.5 text-xs uppercase tracking-[0.18em] transition-colors ${
                isActive(tab.href)
                  ? 'border-brass bg-ink text-paper'
                  : 'border-transparent text-graphite hover:border-line-strong hover:bg-parchment hover:text-ink'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span
                  className={`flex h-5 min-w-[20px] items-center justify-center px-1.5 text-[10px] tabular-nums ${
                    isActive(tab.href) ? 'bg-paper text-ink' : 'bg-linen text-ink'
                  }`}
                >
                  {tab.badge > 99 ? '99+' : tab.badge}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>

      <div className="border-t border-line p-5">
        <p className="eyebrow mb-1 text-[9px] text-stone">Signed in as</p>
        <p className="truncate text-sm text-ink">{buyer?.email}</p>
        <button
          type="button"
          onClick={handleLogout}
          className="rule-link mt-4 text-xs text-graphite transition-colors hover:text-wine"
        >
          Sign out
        </button>
      </div>
    </nav>
  );
}
