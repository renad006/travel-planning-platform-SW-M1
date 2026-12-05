"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ItineraryDetails, addDay, deleteDay, reorderDay, updateVisibility } from "../api";
import { ItineraryDay } from "./ItineraryDay";
import { BudgetSummaryPanel } from "./BudgetSummaryPanel";
import { Plus, Download } from "lucide-react";

export function ItineraryEditor({ initialData }: { initialData: ItineraryDetails }) {
  const [data, setData] = useState(initialData);
  const [newCity, setNewCity] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const router = useRouter();

  const handleUpdate = (updated: ItineraryDetails) => {
    setData(updated);
    setRefreshKey(prev => prev + 1);
    router.refresh();
  };

  const handleAddDay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCity.trim()) return;
    setIsAdding(true);
    try {
      const updated = await addDay(data.id, { city: newCity });
      handleUpdate(updated);
      setNewCity("");
    } catch { alert("Failed to add day"); } finally { setIsAdding(false); }
  };

  const handleDelete = async (dayId: string) => {
    try {
      const updated = await deleteDay(data.id, dayId);
      handleUpdate(updated);
    } catch { alert("Failed to delete day"); }
  };

  const handleReorder = async (dayId: string, currentIndex: number, direction: "up" | "down") => {
    const newPos = direction === "up" ? currentIndex : currentIndex + 2;
    try {
      const updated = await reorderDay(data.id, dayId, newPos);
      handleUpdate(updated);
    } catch { alert("Failed to reorder day"); }
  };

  const toggleVisibility = async () => {
    const newVisibility = data.visibility === 'private' ? 'public' : 'private';
    try {
      await updateVisibility(data.id, newVisibility);
      setData({ ...data, visibility: newVisibility });
    } catch { alert("Failed to change visibility"); }
  };

  const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-card p-4 rounded-xl border border-border gap-4">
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
            className={`px-4 py-2 rounded-full text-sm font-semibold border transition ${data.visibility === 'public' ? 'bg-brand-maroon text-white border-brand-maroon' : 'border-brand-tan hover:bg-brand-tan/20'}`}
          >
            {data.visibility === 'public' ? 'Public' : 'Private'}
          </button>
        </div>
      </div>

      <BudgetSummaryPanel itineraryId={data.id} key={refreshKey} />

      {/* Days List */}
      <div className="space-y-6">
        {data.days.map((day, i) => (
          <ItineraryDay
            key={day._id}
            day={day}
            index={i}
            totalDays={data.days.length}
            itineraryId={data.id}
            onUpdate={handleUpdate}
            onMoveUp={() => handleReorder(day._id, i, "up")}
            onMoveDown={() => handleReorder(day._id, i, "down")}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {/* Add Day Form */}
      {data.days.length < 60 && (
        <form onSubmit={handleAddDay} className="flex flex-col sm:flex-row gap-2 items-start sm:items-center rounded-xl border border-dashed border-brand-tan bg-brand-tan/5 p-4">
          <input
            type="text"
            placeholder="Add a new city (e.g. Cairo, Paris...)"
            value={newCity}
            onChange={(e) => setNewCity(e.target.value)}
            className={inputClass}
          />
          <button type="submit" disabled={isAdding || !newCity} className="shrink-0 rounded-full bg-brand-maroon px-5 py-2 text-sm font-semibold text-white disabled:opacity-50 flex items-center gap-2">
            <Plus className="h-4 w-4" /> {isAdding ? "Adding..." : "Add Day"}
          </button>
        </form>
      )}
    </div>
  );
}