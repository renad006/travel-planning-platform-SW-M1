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

  if (!summary || !summary.total) return null;

  // Safely extract the total without using "any"
  let currencyCode = "USD";
  let totalAmount = 0;

  const rawTotal = summary.total as Record<string, unknown>;
  
  if (typeof rawTotal.amount === "number" && typeof rawTotal.currency === "string") {
    // Handle Member 3's format: { amount: 100, currency: "USD" }
    totalAmount = rawTotal.amount;
    currencyCode = rawTotal.currency;
  } else {
    // Handle standard format: { "USD": 100 }
    const keys = Object.keys(rawTotal);
    if (keys.length > 0) {
      currencyCode = keys[0];
      totalAmount = Number(rawTotal[keys[0]]) || 0;
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <h3 className="font-bold text-lg mb-4">Trip Budget Summary</h3>
      
      {totalAmount === 0 ? (
        <p className="text-sm text-muted-foreground">No budget entries added yet.</p>
      ) : (
        <div className="space-y-4">
          <div className="bg-brand-tan/10 px-4 py-3 rounded-lg border border-brand-tan/30 inline-block min-w-[200px]">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Estimated Cost
            </p>
            <p className="text-3xl font-bold text-brand-maroon mt-1">
              {totalAmount.toFixed(2)} <span className="text-lg">{currencyCode}</span>
            </p>
          </div>
          {summary.stale && (
            <p className="text-xs text-destructive">
              Warning: Exchange rates are stale. Using last available rates from {new Date(summary.rateDate).toLocaleDateString()}.
            </p>
          )}
        </div>
      )}
    </div>
  );
}