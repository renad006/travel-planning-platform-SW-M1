"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ItineraryDetails,
  addDay,
  deleteDay,
  reorderDay,
  updateVisibility,
  updateItinerary,
  getItinerary,
  errorText,
} from "../api";
import { ItineraryDay } from "./ItineraryDay";
import { BudgetSummaryPanel } from "./BudgetSummaryPanel";
import { MonumentDoodles } from "./MonumentDoodles";
import { Plus, Download, Pencil, GripVertical } from "lucide-react";

export function ItineraryEditor({ initialData }: { initialData: ItineraryDetails }) {
  const [data, setData] = useState(initialData);
  const [newCity, setNewCity] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [addError, setAddError] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  // Edit itinerary info (ITN-01)
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(initialData.title);
  const [countries, setCountries] = useState(initialData.countries.join(", "));
  const [startDate, setStartDate] = useState(initialData.startDate.slice(0, 10));
  const [infoError, setInfoError] = useState<string | null>(null);
  const [savingInfo, setSavingInfo] = useState(false);

  const router = useRouter();

  const handleUpdate = (updated: ItineraryDetails) => {
    setData(updated);
    setRefreshKey((prev) => prev + 1);
    router.refresh();
  };

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    const list = countries.split(",").map((c) => c.trim()).filter(Boolean);
    if (!title.trim()) return setInfoError("Title is required.");
    if (list.length === 0) return setInfoError("Select at least one country.");
    if (!startDate) return setInfoError("Start date is required.");
    setSavingInfo(true);
    setInfoError(null);
    try {
      await updateItinerary(data.id, { title: title.trim(), countries: list, startDate });
      handleUpdate(await getItinerary(data.id));
      setEditing(false);
    } catch (err) {
      setInfoError(errorText(err, "Failed to update itinerary"));
    } finally {
      setSavingInfo(false);
    }
  };

  const handleAddDay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCity.trim()) return;
    setIsAdding(true);
    setAddError(null);
    try {
      const updated = await addDay(data.id, { city: newCity.trim() });
      handleUpdate(updated);
      setNewCity("");
    } catch (err) {
      setAddError(errorText(err, "Failed to add day"));
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (dayId: string) => {
    setError(null);
    try {
      handleUpdate(await deleteDay(data.id, dayId));
    } catch (err) {
      setError(errorText(err, "Failed to delete day"));
    }
  };

  // newDayNumber is the 1-based target position
  const moveDay = async (dayId: string, newPos: number) => {
    setError(null);
    try {
      handleUpdate(await reorderDay(data.id, dayId, newPos));
    } catch (err) {
      setError(errorText(err, "Failed to reorder day"));
    }
  };

  const handleDrop = (target: number) => {
    const from = dragIndex;
    setDragIndex(null);
    setOverIndex(null);
    if (from === null || from === target) return;
    void moveDay(data.days[from]._id, target + 1);
  };

  const toggleVisibility = async () => {
    const newVisibility = data.visibility === "private" ? "public" : "private";
    setError(null);
    try {
      await updateVisibility(data.id, newVisibility);
      setData({ ...data, visibility: newVisibility });
    } catch (err) {
      setError(errorText(err, "Failed to change visibility"));
    }
  };

  const inputClass =
    "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="relative z-10 space-y-6 max-w-4xl mx-auto">
      <MonumentDoodles />
      {/* Itinerary info + edit (ITN-01) */}
      <div className="bg-card p-4 rounded-2xl border border-border shadow-sm">
        {editing ? (
          <form onSubmit={handleSaveInfo} className="space-y-3">
            <div>
              <label className="text-xs font-semibold mb-1 block">Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold mb-1 block">Countries (comma separated)</label>
                <input value={countries} onChange={(e) => setCountries(e.target.value)} className={inputClass} placeholder="Egypt, France" />
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block">Start date</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} />
              </div>
            </div>
            {infoError && <p className="text-sm text-destructive font-medium">{infoError}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { setEditing(false); setInfoError(null); }}
                className="px-4 py-2 text-sm font-semibold hover:underline"
                disabled={savingInfo}
              >
                Cancel
              </button>
              <button type="submit" disabled={savingInfo} className="rounded-full bg-brand-maroon px-5 py-2 text-sm font-semibold text-white disabled:opacity-50">
                {savingInfo ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold">Itinerary details</p>
            <button
              onClick={() => { setTitle(data.title); setCountries(data.countries.join(", ")); setStartDate(data.startDate.slice(0, 10)); setEditing(true); }}
              className="shrink-0 flex items-center gap-1 text-sm font-semibold text-brand-maroon hover:underline"
            >
              <Pencil className="h-4 w-4" /> Edit title, countries, start date
            </button>
          </div>
        )}
      </div>

      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-card p-4 rounded-2xl border border-border shadow-sm gap-4">
        <div>
          <p className="text-sm font-semibold">Visibility</p>
          <p className="text-xs text-muted-foreground">Make this itinerary public to share it.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`/api/itineraries/${data.id}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-brand-navy text-white hover:opacity-90 transition"
          >
            <Download className="h-4 w-4" /> Export PDF
          </a>

          <button
            onClick={toggleVisibility}
            className={`px-4 py-2 rounded-full text-sm font-semibold border transition ${data.visibility === "public" ? "bg-brand-maroon text-white border-brand-maroon" : "border-brand-tan hover:bg-brand-tan/20"}`}
          >
            {data.visibility === "public" ? "Public" : "Private"}
          </button>
        </div>
      </div>

      {error && (
        <div className="sticky top-20 z-30 rounded-xl border border-destructive bg-destructive/10 p-3 text-sm font-medium text-destructive shadow">{error}</div>
      )}

      {/* Days List (drag the grip bar to reorder: ITN-08) */}
      <div className="space-y-6">
        {data.days.map((day, i) => (
          <div
            key={day._id}
            onDragOver={(e) => { if (dragIndex !== null) { e.preventDefault(); setOverIndex(i); } }}
            onDrop={(e) => { e.preventDefault(); handleDrop(i); }}
            className={overIndex === i && dragIndex !== null && dragIndex !== i ? "rounded-xl ring-2 ring-brand-maroon" : ""}
          >
            <div
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragEnd={() => { setDragIndex(null); setOverIndex(null); }}
              className="flex cursor-grab items-center gap-1 px-1 pb-1 text-xs text-muted-foreground active:cursor-grabbing"
              title="Drag to reorder"
            >
              <GripVertical className="h-4 w-4" /> Drag to reorder
            </div>
            <ItineraryDay
              day={day}
              index={i}
              totalDays={data.days.length}
              itineraryId={data.id}
              onUpdate={handleUpdate}
              onMoveUp={() => moveDay(day._id, i)}
              onMoveDown={() => moveDay(day._id, i + 2)}
              onDelete={handleDelete}
            />
          </div>
        ))}
      </div>

      {/* Add Day Form */}
      {data.days.length < 60 && (
        <div>
          <form onSubmit={handleAddDay} className="flex flex-col sm:flex-row gap-2 items-start sm:items-center rounded-xl border border-dashed border-brand-tan bg-brand-tan/5 p-4">
            <input
              type="text"
              placeholder="Add a new city (e.g. Cairo, Paris...)"
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
              className={inputClass}
            />
            <button type="submit" disabled={isAdding || !newCity.trim()} className="shrink-0 rounded-full bg-brand-maroon px-5 py-2 text-sm font-semibold text-white disabled:opacity-50 flex items-center gap-2">
              <Plus className="h-4 w-4" /> {isAdding ? "Adding..." : "Add Day"}
            </button>
          </form>
          {addError && <p className="mt-2 text-sm font-medium text-destructive">{addError}</p>}
        </div>
      )}

      <BudgetSummaryPanel itineraryId={data.id} days={data.days} refreshToken={refreshKey} />
    </div>
  );
}