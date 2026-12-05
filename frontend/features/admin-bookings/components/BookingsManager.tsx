"use client";

import { useEffect, useState } from "react";
import { Pagination } from "@/components/ui/pagination";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { listAdminBookings } from "../api.client";
import type {
  AdminBooking,
  AdminBookingsPage,
  BookingFilters,
  BookingStatus,
} from "../types";

const LIMIT = 10;

const STATUSES: { value: BookingStatus; label: string }[] = [
  { value: "pending_payment", label: "Pending payment" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "expired", label: "Expired" },
  { value: "completed", label: "Completed" },
];

const EMPTY_FILTERS: BookingFilters = { type: "", status: "", from: "", to: "" };

function statusLabel(s: BookingStatus) {
  return STATUSES.find((x) => x.value === s)?.label ?? s;
}

function statusClass(s: BookingStatus) {
  if (s === "confirmed" || s === "completed")
    return "bg-brand-navy text-background";
  if (s === "pending_payment") return "bg-brand-tan text-brand-navy";
  return "border border-brand-coffee text-brand-coffee";
}

function formatDates(b: AdminBooking) {
  if (b.type === "hotel") {
    const opts: Intl.DateTimeFormatOptions = { timeZone: "UTC" };
    return `${new Date(b.startDate).toLocaleDateString("en-GB", opts)} → ${new Date(
      b.endDate,
    ).toLocaleDateString("en-GB", opts)}`;
  }
  const opts: Intl.DateTimeFormatOptions = {
    timeZone: "UTC",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return `${new Date(b.startDate).toLocaleString("en-GB", opts)} → ${new Date(
    b.endDate,
  ).toLocaleTimeString("en-GB", { timeZone: "UTC", hour: "2-digit", minute: "2-digit" })}`;
}

type Result = { key: string; data?: AdminBookingsPage; error?: string };

export function BookingsManager() {
  const [filters, setFilters] = useState<BookingFilters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  const key = JSON.stringify([filters, page, reload]);

  useEffect(() => {
    let cancelled = false;
    listAdminBookings(filters, page, LIMIT)
      .then((data) => {
        if (!cancelled) setResult({ key, data });
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setResult({
            key,
            error:
              err instanceof Error ? err.message : "Could not load bookings.",
          });
      });
    return () => {
      cancelled = true;
    };
  }, [filters, page, reload, key]);

  function update(patch: Partial<BookingFilters>) {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  }

  const loading = result?.key !== key;
  const data = result?.data;
  const fieldClass =
    "rounded border border-brand-coffee bg-background px-3 py-2 text-foreground";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm text-brand-coffee">
          Type
          <select
            className={fieldClass}
            value={filters.type}
            onChange={(e) =>
              update({ type: e.target.value as BookingFilters["type"] })
            }
          >
            <option value="">All</option>
            <option value="flight">Flight</option>
            <option value="hotel">Hotel</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-brand-coffee">
          Status
          <select
            className={fieldClass}
            value={filters.status}
            onChange={(e) =>
              update({ status: e.target.value as BookingFilters["status"] })
            }
          >
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-brand-coffee">
          Created from
          <input
            type="date"
            className={fieldClass}
            value={filters.from}
            onChange={(e) => update({ from: e.target.value })}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-brand-coffee">
          Created to
          <input
            type="date"
            className={fieldClass}
            value={filters.to}
            onChange={(e) => update({ to: e.target.value })}
          />
        </label>
        <button
          type="button"
          className="rounded border border-brand-coffee px-3 py-2 text-brand-coffee"
          onClick={() => {
            setFilters(EMPTY_FILTERS);
            setPage(1);
          }}
        >
          Clear filters
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : result?.error ? (
        <ErrorState
          message={result.error}
          onRetry={() => setReload((n) => n + 1)}
        />
      ) : !data || data.items.length === 0 ? (
        <p className="rounded border border-brand-coffee p-6 text-center text-brand-coffee">
          No bookings match these filters.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-navy text-background">
                <tr>
                  <th className="px-3 py-2">Reference</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">User</th>
                  <th className="px-3 py-2">Provider</th>
                  <th className="px-3 py-2">Dates</th>
                  <th className="px-3 py-2">Amount</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Created</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((b) => (
                  <tr key={b.id} className="border-b border-brand-tan">
                    <td className="px-3 py-2">{b.reference ?? "—"}</td>
                    <td className="px-3 py-2 capitalize">{b.type}</td>
                    <td className="px-3 py-2">
                      <div>{b.user.name}</div>
                      <div className="text-xs text-brand-coffee">
                        {b.user.email}
                      </div>
                    </td>
                    <td className="px-3 py-2">{b.provider.name}</td>
                    <td className="px-3 py-2">{formatDates(b)}</td>
                    <td className="px-3 py-2">
                      {b.amount} {b.currency}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded px-2 py-1 text-xs ${statusClass(b.status)}`}
                      >
                        {statusLabel(b.status)}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      {new Date(b.createdAt).toLocaleDateString("en-GB", {
                        timeZone: "UTC",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={data.page}
            limit={data.limit}
            total={data.total}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}