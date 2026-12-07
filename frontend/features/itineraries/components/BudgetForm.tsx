"use client";

import { useState } from "react";
import {
  addBudgetEntry,
  updateBudgetEntry,
  BudgetCategory,
  BudgetEntry,
  ItineraryDetails,
  getItinerary,
  errorText,
} from "../api";

export function BudgetForm({
  itineraryId,
  dayId,
  entry,
  onSuccess,
  onCancel,
}: {
  itineraryId: string;
  dayId: string;
  entry?: BudgetEntry;
  onSuccess: (updated: ItineraryDetails) => void;
  onCancel: () => void;
}) {
  const [category, setCategory] = useState<BudgetCategory>(entry?.category ?? "food");
  const [amount, setAmount] = useState(entry ? String(entry.amount) : "");
  const [currency, setCurrency] = useState(entry?.currency ?? "USD");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return setError("Amount must be greater than 0.");

    setLoading(true);
    setError(null);
    try {
      const body = { category, amount: Number(amount), currency };
      if (entry) await updateBudgetEntry(itineraryId, dayId, entry._id, body);
      else await addBudgetEntry(itineraryId, dayId, body);
      onSuccess(await getItinerary(itineraryId));
    } catch (err) {
      setError(errorText(err, "Failed to save budget entry"));
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

  return (
    <form onSubmit={handleSubmit} className="mt-3 p-3 bg-muted/50 rounded-lg border border-border space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold mb-1 block">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value as BudgetCategory)} className={inputClass}>
            <option value="food">Food</option>
            <option value="accommodation">Accommodation</option>
            <option value="in-city-transport">In-City Transport</option>
            <option value="activities">Activities</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold mb-1 block">Amount</label>
          <div className="flex gap-2">
            <input type="number" min="0" step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} placeholder="0.00" />
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className={inputClass + " w-24"}>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="EGP">EGP</option>
            </select>
          </div>
        </div>
      </div>
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={onCancel} className="text-xs font-semibold hover:underline" disabled={loading}>Cancel</button>
        <button type="submit" className="rounded-full bg-brand-maroon px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50" disabled={loading}>
          {loading ? "Saving..." : entry ? "Save Budget" : "Add Budget"}
        </button>
      </div>
    </form>
  );
}
