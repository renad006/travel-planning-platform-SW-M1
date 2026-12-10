"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ItineraryDay as DayType,
  Activity,
  BudgetEntry,
  TransportCost,
  ItineraryDetails,
  deleteActivity,
  deleteActivityImage,
  deleteBudgetEntry,
  deleteTransportCost,
  updateDay,
  getItinerary,
  errorText,
  formatMoney,
} from "../api";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ActivityForm } from "./ActivityForm";
import { BudgetForm } from "./BudgetForm";
import { TransportForm } from "./TransportForm";
import { LinkBookingForm } from "./LinkBookingForm";
import { ChevronUp, ChevronDown, Trash2, MapPin, Plus, Wallet, Bus, Pencil, Hotel, Plane } from "lucide-react";

const STRIPES = [
  "border-l-brand-maroon",
  "border-l-brand-steel",
  "border-l-brand-tan",
  "border-l-brand-coffee",
  "border-l-brand-navy",
];

function stripeFor(city: string) {
  let h = 0;
  for (const ch of city.toLowerCase()) h = (h + ch.charCodeAt(0)) % 997;
  return STRIPES[h % STRIPES.length];
}

export function ItineraryDay({
  day,
  index,
  totalDays,
  itineraryId,
  onUpdate,
  onMoveUp,
  onMoveDown,
  onDelete,
}: {
  day: DayType;
  index: number;
  totalDays: number;
  itineraryId: string;
  onUpdate: (updated: ItineraryDetails) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: (dayId: string) => void;
}) {
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [editActivity, setEditActivity] = useState<Activity | null>(null);
  const [showDeleteDay, setShowDeleteDay] = useState(false);
  const [deleteActId, setDeleteActId] = useState<string | null>(null);
  const [deleteImgUrl, setDeleteImgUrl] = useState<{ actId: string; url: string } | null>(null);

  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [editBudget, setEditBudget] = useState<BudgetEntry | null>(null);
  const [deleteBudgetId, setDeleteBudgetId] = useState<string | null>(null);

  const [showTransportForm, setShowTransportForm] = useState(false);
  const [editTransport, setEditTransport] = useState<TransportCost | null>(null);
  const [deleteTransportId, setDeleteTransportId] = useState<string | null>(null);

  // Edit day city + notes (ITN-05)
  const [editingDay, setEditingDay] = useState(false);
  const [city, setCity] = useState(day.city);
  const [notes, setNotes] = useState(day.notes ?? "");
  const [dayError, setDayError] = useState<string | null>(null);
  const [savingDay, setSavingDay] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<ItineraryDetails>, fallback: string, done: () => void) => {
    setError(null);
    try {
      onUpdate(await fn());
      done();
    } catch (err) {
      setError(errorText(err, fallback));
      done();
    }
  };

  const handleDeleteActivity = async () => {
    if (!deleteActId) return;
    await run(() => deleteActivity(itineraryId, day._id, deleteActId), "Failed to delete activity", () => setDeleteActId(null));
  };

  const handleDeleteImage = async () => {
    if (!deleteImgUrl) return;
    await run(
      () => deleteActivityImage(itineraryId, day._id, deleteImgUrl.actId, deleteImgUrl.url),
      "Failed to delete image",
      () => setDeleteImgUrl(null),
    );
  };

  const handleDeleteBudget = async () => {
    if (!deleteBudgetId) return;
    await run(
      async () => {
        await deleteBudgetEntry(itineraryId, day._id, deleteBudgetId);
        return getItinerary(itineraryId);
      },
      "Failed to delete budget entry",
      () => setDeleteBudgetId(null),
    );
  };

  const handleDeleteTransport = async () => {
    if (!deleteTransportId) return;
    await run(
      async () => {
        await deleteTransportCost(itineraryId, day._id, deleteTransportId);
        return getItinerary(itineraryId);
      },
      "Failed to delete transport cost",
      () => setDeleteTransportId(null),
    );
  };

  const handleSaveDay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim()) return setDayError("City is required.");
    setSavingDay(true);
    setDayError(null);
    try {
      await updateDay(itineraryId, day._id, { city: city.trim(), notes });
      onUpdate(await getItinerary(itineraryId));
      setEditingDay(false);
    } catch (err) {
      setDayError(errorText(err, "Failed to update day"));
    } finally {
      setSavingDay(false);
    }
  };

  const inputClass =
    "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className={`relative rounded-2xl border border-border border-l-4 ${stripeFor(day.city)} bg-card p-6 shadow-sm transition-shadow hover:shadow-md`}>
      <div className="flex flex-col sm:flex-row items-start justify-between border-b border-border/50 pb-4 mb-4 gap-4">
        <div className="min-w-0 flex-1">
          {editingDay ? (
            <form onSubmit={handleSaveDay} className="space-y-2">
              <input value={city} onChange={(e) => setCity(e.target.value)} className={inputClass} placeholder="City" />
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} rows={2} placeholder="Notes (optional)" />
              {dayError && <p className="text-sm text-destructive font-medium">{dayError}</p>}
              <div className="flex gap-2">
                <button type="submit" disabled={savingDay} className="rounded-full bg-brand-maroon px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50">
                  {savingDay ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => { setEditingDay(false); setDayError(null); setCity(day.city); setNotes(day.notes ?? ""); }}
                  className="text-xs font-semibold hover:underline"
                  disabled={savingDay}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <h3 className="font-bold text-lg flex flex-wrap items-center gap-2">
                <span className="bg-brand-maroon text-white text-xs px-2 py-1 rounded-full">Day {day.dayNumber}</span>
                <MapPin className="h-4 w-4 text-muted-foreground" />
                {day.city}
                <button
                  onClick={() => { setCity(day.city); setNotes(day.notes ?? ""); setEditingDay(true); }}
                  className="p-1 rounded text-muted-foreground hover:bg-muted"
                  title="Edit city and notes"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              </h3>
              <p className="mt-1.5 inline-block rounded-full bg-brand-tan/20 px-3 py-0.5 text-xs font-semibold text-brand-coffee">
                {new Date(day.date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </p>
              {day.notes && <p className="text-sm mt-1 [overflow-wrap:anywhere]">{day.notes}</p>}
              {day.groupDayCount > 1 && (
                <p className="mt-1 text-xs font-semibold text-brand-maroon">
                  {day.groupDayCount}-day stay in {day.city} &middot; group subtotal: {formatMoney(day.groupBudgetSubtotal?.total)}
                </p>
              )}
            </>
          )}

          <div className="flex flex-wrap gap-2 mt-3">
            <Link
              href={`/itineraries/${itineraryId}/hotels?dayId=${day._id}`}
              className="inline-flex items-center gap-1 rounded-full bg-brand-tan/20 px-3 py-1 text-xs font-semibold text-brand-maroon hover:bg-brand-tan/40 transition border border-brand-tan/50"
            >
              <Hotel className="h-3.5 w-3.5" /> Find Hotels
            </Link>
            {index === 0 && (
              <Link
                href={`/itineraries/${itineraryId}/flights?dayId=${day._id}`}
                className="inline-flex items-center gap-1 rounded-full bg-brand-tan/20 px-3 py-1 text-xs font-semibold text-brand-maroon hover:bg-brand-tan/40 transition border border-brand-tan/50"
              >
                <Plane className="h-3.5 w-3.5" /> Find Flights to {day.city}
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 self-end sm:self-start">
          <button onClick={onMoveUp} disabled={index === 0} className="p-1.5 rounded hover:bg-muted disabled:opacity-30" title="Move Up">
            <ChevronUp className="h-4 w-4" />
          </button>
          <button onClick={onMoveDown} disabled={index === totalDays - 1} className="p-1.5 rounded hover:bg-muted disabled:opacity-30" title="Move Down">
            <ChevronDown className="h-4 w-4" />
          </button>
          <button onClick={() => setShowDeleteDay(true)} className="p-1.5 rounded text-destructive hover:bg-destructive/10 ml-2" title="Delete Day">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {error && <p className="mb-3 text-sm font-medium text-destructive">{error}</p>}

      <div className="space-y-3">
        {day.activities.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No activities planned for this day.</p>
        ) : (
          day.activities.map((act) =>
            editActivity?._id === act._id ? (
              <ActivityForm
                key={act._id}
                itineraryId={itineraryId}
                dayId={day._id}
                activity={act}
                onUpdated={onUpdate}
                onSuccess={(updated) => { onUpdate(updated); setEditActivity(null); }}
                onCancel={() => setEditActivity(null)}
              />
            ) : (
              <div key={act._id} className="flex gap-4 rounded-xl border border-border/50 bg-background/60 p-3 transition-colors hover:bg-brand-tan/10">
                <div className="w-14 shrink-0 text-center">
                  <span className="inline-block rounded-md bg-brand-navy/10 px-2 py-1 text-xs font-bold text-brand-navy">{act.time || "--:--"}</span>
                </div>
                {act.images && act.images.length > 0 && (
                  <div className="flex max-w-[11rem] shrink-0 flex-wrap gap-1">
                    {act.images.map((url) => (
                      <div key={url} className="h-16 w-16 rounded-md overflow-hidden relative group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt={act.name} className="h-full w-full object-cover" />
                        <button
                          onClick={() => setDeleteImgUrl({ actId: act._id, url })}
                          className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center text-white"
                          title="Remove image"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <p className="font-semibold [overflow-wrap:anywhere]">{act.name}</p>
                    <div className="flex shrink-0 items-center gap-3">
                      {act.cost ? <span className="text-sm font-medium">{act.cost} {act.currency}</span> : null}
                      <button onClick={() => { setShowActivityForm(false); setEditActivity(act); }} className="text-brand-maroon hover:underline text-xs">Edit</button>
                      <button onClick={() => setDeleteActId(act._id)} className="text-destructive hover:underline text-xs">Remove</button>
                    </div>
                  </div>
                  {act.description && <p className="text-sm mt-1 [overflow-wrap:anywhere]">{act.description}</p>}
                </div>
              </div>
            ),
          )
        )}
      </div>

      {showActivityForm ? (
        <ActivityForm
          itineraryId={itineraryId}
          dayId={day._id}
          onUpdated={onUpdate}
          onSuccess={(updated) => { onUpdate(updated); setShowActivityForm(false); }}
          onCancel={() => setShowActivityForm(false)}
        />
      ) : (
        <button
          onClick={() => { setEditActivity(null); setShowActivityForm(true); }}
          className="mt-4 flex items-center gap-1 text-sm font-semibold text-brand-maroon hover:underline"
        >
          <Plus className="h-4 w-4" /> Add Activity
        </button>
      )}

      <div className="mt-6 grid gap-4 border-t border-border/50 pt-4 md:grid-cols-2">
        <div className="rounded-xl bg-muted/30 p-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold flex items-center gap-2"><Wallet className="h-4 w-4" /> Daily Budget</h4>
            <button
              onClick={() => { setEditBudget(null); setShowBudgetForm(!showBudgetForm); }}
              className="text-xs text-brand-maroon hover:underline font-semibold"
            >
              {showBudgetForm ? "Cancel" : "+ Add Entry"}
            </button>
          </div>
          {day.budgetEntries && day.budgetEntries.length > 0 && (
            <ul className="mt-2 space-y-1">
              {day.budgetEntries.map((b) =>
                editBudget?._id === b._id ? (
                  <li key={b._id}>
                    <BudgetForm
                      itineraryId={itineraryId}
                      dayId={day._id}
                      entry={b}
                      onSuccess={(u) => { onUpdate(u); setEditBudget(null); }}
                      onCancel={() => setEditBudget(null)}
                    />
                  </li>
                ) : (
                  <li key={b._id} className="text-sm flex items-center justify-between gap-2 bg-muted/20 px-2 py-1 rounded">
                    <span className="capitalize">{b.category.replace(/-/g, " ")}</span>
                    <span className="flex items-center gap-3">
                      {b.amount} {b.currency}
                      <button onClick={() => { setShowBudgetForm(false); setEditBudget(b); }} className="text-xs text-brand-maroon hover:underline">Edit</button>
                      <button onClick={() => setDeleteBudgetId(b._id)} className="text-xs text-destructive hover:underline">Delete</button>
                    </span>
                  </li>
                ),
              )}
            </ul>
          )}
          {showBudgetForm && (
            <BudgetForm itineraryId={itineraryId} dayId={day._id} onSuccess={(u) => { onUpdate(u); setShowBudgetForm(false); }} onCancel={() => setShowBudgetForm(false)} />
          )}
        </div>

        <div className="rounded-xl bg-muted/30 p-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold flex items-center gap-2"><Bus className="h-4 w-4" /> Transport Costs</h4>
            <button
              onClick={() => { setEditTransport(null); setShowTransportForm(!showTransportForm); }}
              className="text-xs text-brand-maroon hover:underline font-semibold"
            >
              {showTransportForm ? "Cancel" : "+ Add Transport"}
            </button>
          </div>
          {day.transportCosts && day.transportCosts.length > 0 && (
            <ul className="mt-2 space-y-1">
              {day.transportCosts.map((t) =>
                editTransport?._id === t._id ? (
                  <li key={t._id}>
                    <TransportForm
                      itineraryId={itineraryId}
                      dayId={day._id}
                      cost={t}
                      onSuccess={(u) => { onUpdate(u); setEditTransport(null); }}
                      onCancel={() => setEditTransport(null)}
                    />
                  </li>
                ) : (
                  <li key={t._id} className="text-sm flex items-center justify-between gap-2 bg-muted/20 px-2 py-1 rounded">
                    <span>{t.mode}: {t.fromCity} &rarr; {t.toCity}</span>
                    <span className="flex items-center gap-3">
                      {t.amount} {t.currency}
                      <button onClick={() => { setShowTransportForm(false); setEditTransport(t); }} className="text-xs text-brand-maroon hover:underline">Edit</button>
                      <button onClick={() => setDeleteTransportId(t._id)} className="text-xs text-destructive hover:underline">Delete</button>
                    </span>
                  </li>
                ),
              )}
            </ul>
          )}
          {showTransportForm && (
            <TransportForm itineraryId={itineraryId} dayId={day._id} onSuccess={(u) => { onUpdate(u); setShowTransportForm(false); }} onCancel={() => setShowTransportForm(false)} />
          )}
        </div>
      </div>

      {/* ITN-27 (bonus): link a confirmed hotel/flight booking to this day */}
      <LinkBookingForm itineraryId={itineraryId} dayId={day._id} entries={day.budgetEntries ?? []} onUpdate={onUpdate} />

      <ConfirmDialog open={showDeleteDay} title="Delete Day" description="Are you sure? This will delete all activities and budgets for this day." confirmLabel="Delete" onConfirm={() => { setShowDeleteDay(false); onDelete(day._id); }} onCancel={() => setShowDeleteDay(false)} />
      <ConfirmDialog open={!!deleteActId} title="Delete Activity" description="Remove this activity?" confirmLabel="Delete" onConfirm={handleDeleteActivity} onCancel={() => setDeleteActId(null)} />
      <ConfirmDialog open={!!deleteImgUrl} title="Remove Image" description="Remove this image from the activity?" confirmLabel="Remove" onConfirm={handleDeleteImage} onCancel={() => setDeleteImgUrl(null)} />
      <ConfirmDialog open={!!deleteBudgetId} title="Delete Budget Entry" description="Remove this budget entry?" confirmLabel="Delete" onConfirm={handleDeleteBudget} onCancel={() => setDeleteBudgetId(null)} />
      <ConfirmDialog open={!!deleteTransportId} title="Delete Transport Cost" description="Remove this transport cost?" confirmLabel="Delete" onConfirm={handleDeleteTransport} onCancel={() => setDeleteTransportId(null)} />
    </div>
  );
}