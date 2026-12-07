"use client";

import { useState } from "react";
import {
  addTransportCost,
  updateTransportCost,
  ItineraryDetails,
  TransportCost,
  getItinerary,
  errorText,
} from "../api";

export function TransportForm({
  itineraryId,
  dayId,
  cost,
  onSuccess,
  onCancel,
}: {
  itineraryId: string;
  dayId: string;
  cost?: TransportCost;
  onSuccess: (updated: ItineraryDetails) => void;
  onCancel: () => void;
}) {
  const [mode, setMode] = useState(cost?.mode ?? "Train");
  const [fromCity, setFromCity] = useState(cost?.fromCity ?? "");
  const [toCity, setToCity] = useState(cost?.toCity ?? "");
  const [amount, setAmount] = useState(cost ? String(cost.amount) : "");
  const [currency, setCurrency] = useState(cost?.currency ?? "USD");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromCity.trim() || !toCity.trim()) return setError("From and To are required.");
    if (!amount || Number(amount) <= 0) return setError("Cost must be greater than 0.");

    setLoading(true);
    setError(null);
    try {
      const body = { mode, fromCity: fromCity.trim(), toCity: toCity.trim(), amount: Number(amount), currency };
      if (cost) await updateTransportCost(itineraryId, dayId, cost._id, body);
      else await addTransportCost(itineraryId, dayId, body);
      onSuccess(await getItinerary(itineraryId));
    } catch (err) {
      setError(errorText(err, "Failed to save transport cost"));
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

  return (
    <form onSubmit={handleSubmit} className="mt-3 p-3 bg-muted/50 rounded-lg border border-border space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold mb-1 block">Mode</label>
          <select value={mode} onChange={(e) => setMode(e.target.value)} className={inputClass}>
            <option value="Flight">Flight</option>
            <option value="Train">Train</option>
            <option value="Bus">Bus</option>
            <option value="Car">Car</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold mb-1 block">Cost</label>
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
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold mb-1 block">From</label>
          <input required value={fromCity} onChange={(e) => setFromCity(e.target.value)} className={inputClass} placeholder="e.g. Cairo" />
        </div>
        <div>
          <label className="text-xs font-semibold mb-1 block">To</label>
          <input required value={toCity} onChange={(e) => setToCity(e.target.value)} className={inputClass} placeholder="e.g. Alexandria" />
        </div>
      </div>
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={onCancel} className="text-xs font-semibold hover:underline" disabled={loading}>Cancel</button>
        <button type="submit" className="rounded-full bg-brand-maroon px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50" disabled={loading}>
          {loading ? "Saving..." : cost ? "Save Transport" : "Add Transport"}
        </button>
      </div>
    </form>
  );
}
