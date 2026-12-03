"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Paginated } from "@/lib/types";
import { NOTIFICATIONS_CHANGED } from "@/features/notifications/events";
import type { AppNotification } from "@/features/notifications/types";

const REFRESH_MS = 30_000;

function BellIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </svg>
  );
}

export default function NotificationBell() {
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener(NOTIFICATIONS_CHANGED, refresh);
    const timer = window.setInterval(refresh, REFRESH_MS);
    return () => {
      window.removeEventListener(NOTIFICATIONS_CHANGED, refresh);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get<Paginated<AppNotification>>("/api/notifications", {
        params: { unread: "true", limit: 1 },
        skipAuthRedirect: true,
      })
      .then((res) => {
        if (!cancelled) setUnread(res.total);
      })
      .catch(() => {
        // keep the last known count
      });
    return () => {
      cancelled = true;
    };
  }, [pathname, tick]);

  return (
    <Link
      href="/notifications"
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
      className="relative rounded-full p-2 text-brand-tan transition-colors hover:bg-white/10"
    >
      <BellIcon />
      {unread > 0 && (
        <span className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-brand-maroon px-1 text-center text-[11px] font-bold leading-5 text-primary-foreground ring-2 ring-brand-navy">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}