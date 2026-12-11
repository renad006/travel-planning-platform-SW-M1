"use client";

import { useEffect, useMemo, useState } from "react";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { getAnalytics } from "../api.client";
import type { AnalyticsFilters, ProviderAnalytics } from "../types";

type TypeFilter = "all" | "flight" | "hotel";
type Result = { key: string; rows?: ProviderAnalytics[]; error?: string };

const EMPTY: AnalyticsFilters = { from: "", to: "" };
const CHART_ROWS = 10;

function money(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function typeLabel(t: ProviderAnalytics["providerType"]) {
  return t === "flight" ? "Airline" : "Hotel";
}

export function AnalyticsManager() {
  const [filters, setFilters] = useState<AnalyticsFilters>(EMPTY);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  const invalidRange = !!filters.from && !!filters.to && filters.from > filters.to;
  const key = JSON.stringify([filters, reload]);

  useEffect(() => {
    if (invalidRange) return;
    let cancelled = false;
    getAnalytics(filters)
      .then((rows) => {
        if (!cancelled) setResult({ key, rows });
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setResult({
            key,
            error: err instanceof Error ? err.message : "Could not load analytics.",
          });
      });
    return () => {
      cancelled = true;
    };
  }, [filters, key, invalidRange]);

  const loading = !invalidRange && result?.key !== key;
  const allRows = result?.key === key ? result.rows : undefined;

  const rows = useMemo(
    () => (allRows ?? []).filter((r) => typeFilter === "all" || r.providerType === typeFilter),
    [allRows, typeFilter],
  );

  const totals = useMemo(
    () =>
      rows.reduce(
        (t, r) => ({
          bookings: t.bookings + r.bookingsCount,
          gross: t.gross + r.grossRevenue,
          refunded: t.refunded + r.refundedAmount,
          net: t.net + r.netRevenue,
        }),
        { bookings: 0, gross: 0, refunded: 0, net: 0 },
      ),
    [rows],
  );

  const chartRows = rows.slice(0, CHART_ROWS);
  const maxNet = Math.max(0, ...chartRows.map((r) => r.netRevenue));

  const fieldClass =
    "rounded border border-brand-coffee bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-brand-tan";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm text-brand-coffee">
          From
          <input
            type="date"
            className={fieldClass}
            value={filters.from}
            onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-brand-coffee">
          To
          <input
            type="date"
            className={fieldClass}
            value={filters.to}
            onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-brand-coffee">
          Provider type
          <select
            className={fieldClass}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
          >
            <option value="all">All</option>
            <option value="flight">Airlines</option>
            <option value="hotel">Hotels</option>
          </select>
        </label>
        <button
          type="button"
          className="rounded border border-brand-coffee px-3 py-2 text-brand-coffee"
          onClick={() => {
            setFilters(EMPTY);
            setTypeFilter("all");
          }}
        >
          Clear filters
        </button>
      </div>

      {invalidRange ? (
        <p role="alert" className="text-sm text-brand-maroon">
          The start date must be on or before the end date.
        </p>
      ) : loading ? (
        <LoadingState />
      ) : result?.error ? (
        <ErrorState message={result.error} onRetry={() => setReload((n) => n + 1)} />
      ) : rows.length === 0 ? (
        <p className="rounded border border-brand-coffee p-6 text-center text-brand-coffee">
          No paid bookings in this period.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Bookings" value={String(totals.bookings)} />
            <Stat label="Gross revenue" value={money(totals.gross)} />
            <Stat label="Refunded" value={money(totals.refunded)} />
            <Stat label="Net revenue" value={money(totals.net)} highlight />
          </div>

          <section aria-labelledby="chart-title" className="rounded-xl border border-brand-tan bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 id="chart-title" className="text-lg font-semibold text-brand-navy">
                Net revenue by provider
              </h2>
              <div className="flex items-center gap-4 text-xs text-brand-coffee">
                <span className="flex items-center gap-1">
                  <span className="inline-block h-3 w-3 rounded-sm bg-brand-navy" /> Hotel
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block h-3 w-3 rounded-sm bg-brand-maroon" /> Airline
                </span>
              </div>
            </div>
            <ul className="space-y-3">
              {chartRows.map((r) => {
                const pct = maxNet > 0 ? Math.max(0, (r.netRevenue / maxNet) * 100) : 0;
                return (
                  <li key={`${r.providerType}-${r.providerId}`} className="flex items-center gap-3">
                    <span className="w-40 shrink-0 truncate text-sm" title={r.providerName}>
                      {r.providerName}
                    </span>
                    <div className="h-6 flex-1 rounded bg-brand-tan/30" aria-hidden="true">
                      <div
                        className={`h-6 rounded ${
                          r.providerType === "hotel" ? "bg-brand-navy" : "bg-brand-maroon"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-24 shrink-0 text-right text-sm font-semibold tabular-nums">
                      {money(r.netRevenue)}
                    </span>
                  </li>
                );
              })}
            </ul>
            {rows.length > CHART_ROWS && (
              <p className="mt-3 text-xs text-brand-coffee">
                Showing the top {CHART_ROWS} providers. The table lists all {rows.length}.
              </p>
            )}
          </section>

          <div className="overflow-x-auto rounded-xl border border-brand-tan">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-navy text-background">
                <tr>
                  <th className="px-3 py-2">Provider</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2 text-right">Bookings</th>
                  <th className="px-3 py-2 text-right">Gross revenue</th>
                  <th className="px-3 py-2 text-right">Refunded</th>
                  <th className="px-3 py-2 text-right">Net revenue</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={`${r.providerType}-${r.providerId}`} className="border-b border-brand-tan">
                    <td className="px-3 py-2 font-medium">{r.providerName}</td>
                    <td className="px-3 py-2">{typeLabel(r.providerType)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.bookingsCount}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{money(r.grossRevenue)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{money(r.refundedAmount)}</td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums">{money(r.netRevenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-brand-coffee">
            Revenue is paid bookings minus refunds, in the platform currency (EGP). The date range applies to the
            payment date.
          </p>
        </>
      )}
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div
      className={`rounded-xl p-4 ${
        highlight ? "bg-brand-navy text-background" : "border border-brand-tan bg-white text-foreground"
      }`}
    >
      <p className={`text-xs ${highlight ? "text-brand-tan" : "text-brand-coffee"}`}>{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}