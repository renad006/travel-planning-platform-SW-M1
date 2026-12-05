"use client";

import { useEffect, useState } from "react";
import { BudgetSummary, getBudgetSummary } from "../api";
import { Loader2 } from "lucide-react";

export function BudgetSummaryPanel({ itineraryId }: { itineraryId: string }) {
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getBudgetSummary(itineraryId)
      .then((res) => { if (active) setSummary(res); })
      .catch((err: unknown) => { if (active) setError(err instanceof Error ? err.message : "Failed to load summary"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [itineraryId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-6 border rounded-xl bg-card">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">Calculating budget...</span>
      </div>
    );
  }

  if (error) {
    return <div className="p-4 rounded-xl border border-destructive bg-destructive/10 text-destructive text-sm font-medium">{error}</div>;
  }

  if (!summary) return null;

  const currencies = Object.keys(summary.total || {});
  const hasTotal = currencies.length > 0;

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <h3 className="font-bold text-lg mb-4">Trip Budget Summary</h3>
      {!hasTotal ? (
        <p className="text-sm text-muted-foreground">No budget entries added yet.</p>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            {currencies.map((curr) => {
              const rawVal = summary.total[curr];
              let displayVal = "0.00";
              if (typeof rawVal === 'number') displayVal = rawVal.toFixed(2);
              else if (typeof rawVal === 'string') {
                const parsed = parseFloat(rawVal);
                displayVal = isNaN(parsed) ? rawVal : parsed.toFixed(2);
              }
              return (
                <div key={curr} className="bg-brand-tan/10 px-4 py-3 rounded-lg border border-brand-tan/30 flex-1 min-w-[120px]">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total ({curr})</p>
                  <p className="text-2xl font-bold text-brand-maroon">{displayVal}</p>
                </div>
              );
            })}
          </div>
          {summary.stale && (
            <p className="text-xs text-destructive">Warning: Exchange rates are stale. Using last available rates from {new Date(summary.rateDate).toLocaleDateString()}.</p>
          )}
        </div>
      )}
    </div>
  );
}