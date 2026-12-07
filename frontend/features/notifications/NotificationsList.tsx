"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Paginated } from "@/lib/types";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { NOTIFICATIONS_CHANGED } from "./events";
import type { AppNotification } from "./types";

const LIMIT = 10;

type Result = { key: string; data?: Paginated<AppNotification>; error?: string };

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}

function tellNavbar() {
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
}

function tabClass(active: boolean) {
  return `rounded-full px-4 py-1.5 text-sm font-semibold transition ${
    active
      ? "bg-brand-navy text-primary-foreground"
      : "border border-brand-steel/50 text-foreground hover:bg-brand-tan/30"
  }`;
}

export default function NotificationsList() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [tick, setTick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const key = `${page}|${unreadOnly}|${tick}`;
  useEffect(() => {
    let cancelled = false;

    async function fetchNotifications() {
      try {
        const data = await api.get<Paginated<AppNotification>>("/api/notifications", {
          params: { page, limit: LIMIT, ...(unreadOnly ? { unread: "true" } : {}) },
        });
        if (!cancelled) setResult({ key, data });
      } catch (err) {
        if (!cancelled) {
          setResult({
            key,
            error:
              err instanceof ApiError && err.statusCode < 500
                ? err.messages.join(" ")
                : "We couldn't load your notifications.",
          });
        }
      }
    }

    fetchNotifications();

    // Poll every 30 seconds for the list itself
    const interval = setInterval(() => {
      if (!cancelled) fetchNotifications();
    }, 30000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [key, page, unreadOnly]);
    // Listen for the global notification refresh event (triggered by the Bell's polling)
  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener(NOTIFICATIONS_CHANGED, refresh);
    return () => window.removeEventListener(NOTIFICATIONS_CHANGED, refresh);
  }, []);

  const loading = !result || result.key !== key;
  const items = result?.data?.items ?? [];
  const total = result?.data?.total ?? 0;

  function changeFilter(next: boolean) {
    setUnreadOnly(next);
    setPage(1);
  }

  async function markOne(n: AppNotification) {
    if (busy) return;
    setBusy(true);
    try {
      await api.patch(`/api/notifications/${n._id}/read`);
      tellNavbar();
      if (unreadOnly && page > 1 && items.length === 1) setPage(page - 1);
      else setTick((t) => t + 1);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.messages.join(" ") : "Could not update the notification.");
    } finally {
      setBusy(false);
    }
  }

  async function markAll() {
    if (busy) return;
    setBusy(true);
    try {
      await api.patch("/api/notifications/read-all");
      tellNavbar();
      toast.success("All notifications marked as read");
      setPage(1);
      setTick((t) => t + 1);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.messages.join(" ") : "Could not update the notifications.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="group" aria-label="Filter notifications">
          <button type="button" aria-pressed={!unreadOnly} onClick={() => changeFilter(false)} className={tabClass(!unreadOnly)}>
            All
          </button>
          <button type="button" aria-pressed={unreadOnly} onClick={() => changeFilter(true)} className={tabClass(unreadOnly)}>
            Unread
          </button>
        </div>
        <button
          type="button"
          onClick={markAll}
          disabled={busy}
          className="rounded-full border border-brand-maroon px-4 py-1.5 text-sm font-semibold text-brand-maroon transition hover:bg-brand-maroon hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          Mark all as read
        </button>
      </div>

      <div className="mt-6">
        {loading ? (
          <LoadingState />
        ) : result?.error ? (
          <ErrorState message={result.error} onRetry={() => setTick((t) => t + 1)} />
        ) : items.length === 0 ? (
          <EmptyState
            title={unreadOnly ? "No unread notifications" : "No notifications yet"}
            description={
              unreadOnly
                ? "You are all caught up."
                : "We will let you know when something happens on your account or bookings."
            }
          />
        ) : (
          <>
            <ul className="space-y-3">
              {items.map((n) => (
                <li
                  key={n._id}
                  className={`rounded-xl border p-4 ${
                    n.read ? "border-border bg-background" : "border-brand-maroon/40 bg-brand-tan/20"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {!n.read && (
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-maroon"
                            role="img"
                            aria-label="Unread"
                          />
                        )}
                        <h2 className={`break-words text-sm text-foreground ${n.read ? "font-medium" : "font-bold"}`}>
                          {n.title}
                        </h2>
                      </div>
                      <p className="mt-1 break-words text-sm text-muted-foreground">{n.message}</p>
                      <p className="mt-2 text-xs text-muted-foreground">{formatTime(n.createdAt)}</p>
                    </div>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markOne(n)}
                        disabled={busy}
                        className="shrink-0 rounded-full border border-brand-steel/60 px-3 py-1 text-xs font-semibold text-foreground transition hover:bg-brand-steel hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <Pagination page={page} limit={LIMIT} total={total} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}