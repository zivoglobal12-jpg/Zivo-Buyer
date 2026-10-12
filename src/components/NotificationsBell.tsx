'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';
import { clientEnvelope, clientFetch, describeClientError } from '@/lib/client-api';
import { useAuth } from '@/context/AuthContext';
import { formatDateTime } from '@/lib/format';
import type { BuyerNotification } from '@/lib/types';

/**
 * Order and offer updates arrive as backend notifications, and there is no push
 * channel to the browser, so the badge polls on a timer and the list is fetched
 * only when the panel is opened.
 */
const POLL_MS = 30000;
const PANEL_LIMIT = 15;

/** Null means this poll did not land; the next tick asks again. */
async function readUnread(): Promise<number | null> {
  try {
    const data = await clientFetch<{ count: number }>('/api/buyer/notifications/unread-count');
    return Number(data.count) || 0;
  } catch {
    return null;
  }
}

export function NotificationsBell() {
  const { buyer } = useAuth();
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<BuyerNotification[] | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wrapper = useRef<HTMLDivElement>(null);

  const signedIn = Boolean(buyer);

  // The Navbar keys this component on the signed-in identity, so a new session
  // mounts with an empty badge instead of inheriting the last one.
  useEffect(() => {
    if (!signedIn) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      const count = await readUnread();
      if (!alive) return;
      if (count !== null) setUnread(count);
      timer = setTimeout(() => void poll(), POLL_MS);
    };
    timer = setTimeout(() => void poll(), 0);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [signedIn]);

  const loadList = useCallback(async () => {
    setError(null);
    try {
      const payload = await clientEnvelope<BuyerNotification[]>('/api/buyer/notifications', {
        query: { limit: PANEL_LIMIT },
      });
      setItems(payload.data ?? []);
      setUnread(Number(payload.unreadCount) || 0);
    } catch (cause) {
      setError(describeClientError(cause));
      setItems(null);
    }
  }, []);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) void loadList();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onClick = (event: MouseEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  const markRead = async (notification: BuyerNotification) => {
    if (notification.read) return;
    setItems((current) => (current ? current.map((n) => (n.id === notification.id ? { ...n, read: true } : n)) : current));
    setUnread((count) => Math.max(count - 1, 0));
    try {
      await clientEnvelope(`/api/buyer/notifications/${encodeURIComponent(notification.id)}/read`, { method: 'POST' });
    } catch {
      // The server keeps its own copy; the next open shows the truth.
    }
  };

  const markAllRead = async () => {
    setItems((current) => (current ? current.map((n) => ({ ...n, read: true })) : current));
    setUnread(0);
    try {
      await clientEnvelope('/api/buyer/notifications/read-all', { method: 'POST' });
    } catch (cause) {
      setError(describeClientError(cause));
    }
  };

  if (!signedIn) return null;

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="relative flex items-center justify-center text-ink transition-colors hover:text-brass-dark"
      >
        <span className="sr-only">
          {unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        </span>
        <Bell className="h-6 w-6" strokeWidth={1.4} aria-hidden />
        {unread > 0 && (
          <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brass px-1 text-[10px] font-bold leading-none text-paper">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 z-50 mt-3 max-h-[70vh] w-[min(92vw,380px)] overflow-y-auto border border-line bg-paper shadow-2xl shadow-noir/10"
        >
          <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-line bg-paper px-4 py-3">
            <p className="eyebrow text-[10px] text-stone">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="rule-link text-[10px] text-graphite transition-colors hover:text-ink"
              >
                Mark all read
              </button>
            )}
          </div>

          {error ? (
            <p role="alert" className="px-4 py-6 text-sm leading-relaxed text-wine">{error}</p>
          ) : items === null ? (
            <p className="px-4 py-6 text-sm text-stone">Loading…</p>
          ) : items.length === 0 ? (
            <p className="px-4 py-6 text-sm leading-relaxed text-stone">
              Nothing has landed here yet. Payment, dispatch and offer replies appear in this list.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {items.map((notification) => (
                <li key={notification.id}>
                  {notification.link ? (
                    <Link
                      href={notification.link}
                      onClick={() => void markRead(notification)}
                      className={`block px-4 py-3 transition-colors hover:bg-parchment ${notification.read ? 'text-stone' : 'text-ink'}`}
                    >
                      <NotificationBody notification={notification} />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void markRead(notification)}
                      className={`block w-full px-4 py-3 text-left transition-colors hover:bg-parchment ${notification.read ? 'text-stone' : 'text-ink'}`}
                    >
                      <NotificationBody notification={notification} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function NotificationBody({ notification }: { notification: BuyerNotification }) {
  return (
    <span className="block">
      <span className="flex items-baseline gap-2">
        <span className="eyebrow text-[9px] text-stone">{notification.kind}</span>
        {!notification.read && <span className="h-1.5 w-1.5 rounded-full bg-brass" aria-label="Unread" />}
      </span>
      <span className="mt-1 block text-sm leading-snug text-ink">{notification.title}</span>
      <span className="mt-1 block text-xs leading-relaxed text-graphite">{notification.body}</span>
      <span className="eyebrow mt-2 block text-[9px] text-mist">{formatDateTime(notification.createdAt)}</span>
    </span>
  );
}
