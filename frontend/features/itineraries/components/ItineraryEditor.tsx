"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ItineraryDetails, addDay, deleteDay, reorderDay } from "../api";
import { ItineraryDay } from "./ItineraryDay";
import { Plus } from "lucide-react";

export function ItineraryEditor({ initialData }: { initialData: ItineraryDetails }) {
  const [data, setData] = useState(initialData);
  const [newCity, setNewCity] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const router = useRouter();

  const handleUpdate = (updated: ItineraryDetails) => {
    setData(updated);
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
    } catch {
      alert("Failed to add day");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (dayId: string) => {
    try {
      const updated = await deleteDay(data.id, dayId);
      handleUpdate(updated);
    } catch {
      alert("Failed to delete day");
    }
  };

  const handleReorder = async (dayId: string, currentIndex: number, direction: "up" | "down") => {
    const newPos = direction === "up" ? currentIndex : currentIndex + 2;
    try {
      const updated = await reorderDay(data.id, dayId, newPos);
      handleUpdate(updated);
    } catch {
      alert("Failed to reorder day");
    }
  };

  const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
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

      {data.days.length < 60 && (
        <form onSubmit={handleAddDay} className="flex gap-2 items-center rounded-xl border border-dashed border-brand-tan bg-brand-tan/5 p-4">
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