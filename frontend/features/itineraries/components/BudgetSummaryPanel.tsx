"use client";

import { useEffect, useState } from "react";
import { BudgetSummary, ItineraryDay, getBudgetSummary, errorText, formatMoney } from "../api";
import { Loader2 } from "lucide-react";

const CURRENCIES = ["USD", "EUR", "EGP"];

function categoryLabel(key: string) {
  return key.replace(/-/g, " ");
}

function dayTotals(day: ItineraryDay): Record<string, number> {
  const sums: Record<string, number> = {};
  for (const b of day.budgetEntries ?? []) sums[b.currency] = (sums[b.currency] ?? 0) + b.amount;
  for (const t of day.transportCosts ?? []) sums[t.currency] = (sums[t.currency] ?? 0) + t.amount;
  return sums;
}

export function BudgetSummaryPanel({
  itineraryId,
  days,
  refreshToken,
}: {
  itineraryId: string;
  days: ItineraryDay[];
  refreshToken: number;
}) {
  const [currency, setCurrency] = useState("USD");
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getBudgetSummary(itineraryId, currency)
      .then((res) => { if (active) { setSummary(res); setError(null); } })
      .catch((err: unknown) => { if (active) setError(errorText(err, "Failed to load summary")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [itineraryId, currency, refreshToken]);

  const changeCurrency = (c: string) => {
    setLoading(true);
    setCurrency(c);
  };

  const categories = summary?.byCategory ? Object.entries(summary.byCategory) : [];
  const catValue = (v: unknown): number => {
    if (typeof v === "number") return v;
    if (v && typeof v === "object") {
      const r = v as Record<string, number>;
      return r[currency] ?? Object.values(r)[0] ?? 0;
    }
    return 0;
  };
  const maxCat = Math.max(1, ...categories.map(([, v]) => catValue(v)));
  const dayRows = days
    .map((d) => ({ day: d, sums: dayTotals(d) }))
    .filter((r) => Object.keys(r.sums).length > 0);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-bold text-lg">Trip Budget Summary</h3>
        <label className="flex items-center gap-2 text-sm font-semibold">
          Currency
          <select
            value={currency}
            onChange={(e) => changeCurrency(e.target.value)}
            className="rounded-md border border-input bg-background px-2 py-1 text-sm"
          >
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </div>

      {loading && !summary ? (
        <div className="flex items-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          <span className="ml-2 text-sm text-muted-foreground">Calculating budget...</span>
        </div>
      ) : error ? (
        <p className="text-sm font-medium text-destructive">{error}</p>
      ) : summary ? (
        <div className="space-y-5">
          <div className="inline-block min-w-[200px] rounded-lg border border-brand-tan/30 bg-brand-tan/10 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Estimated Cost</p>
            <p className="mt-1 text-3xl font-bold text-brand-maroon">
              {loading ? "..." : formatMoney(summary.total)}
            </p>
          </div>

          {categories.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold">By category</h4>
              <ul className="space-y-1">
                {categories.map(([key, value]) => (
                  <li key={key} className="rounded bg-muted/20 px-2 py-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="capitalize">{categoryLabel(key)}</span>
                      <span>{typeof value === "number" ? `${(value as number).toFixed(2)} ${currency}` : formatMoney(value)}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-muted">
                      <div className="h-1.5 rounded-full bg-brand-maroon transition-all" style={{ width: `${(catValue(value) / maxCat) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {dayRows.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold">By day (as entered, not converted)</h4>
              <ul className="space-y-1">
                {dayRows.map(({ day, sums }) => (
                  <li key={day._id} className="flex justify-between rounded bg-muted/20 px-2 py-1 text-sm">
                    <span>Day {day.dayNumber} - {day.city}</span>
                    <span>{formatMoney(sums)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {summary.rateDate && (
            <p className="text-xs text-muted-foreground">
              Exchange rates from {new Date(summary.rateDate).toLocaleDateString("en-GB")}.
            </p>
          )}
          {(summary.stale || summary.warning) && (
            <p className="text-xs text-destructive">
              {summary.warning ?? "Warning: exchange rates are stale. Using the last available rates."}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}