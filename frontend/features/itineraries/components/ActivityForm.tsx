"use client";

import { useState } from "react";
import { addActivity, uploadActivityImage, Activity, ItineraryDetails } from "../api";
import { ImageUploader } from "@/components/ui/image-uploader";

export function ActivityForm({
  itineraryId,
  dayId,
  onSuccess,
  onCancel,
}: {
  itineraryId: string;
  dayId: string;
  onSuccess: (updated: ItineraryDetails) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [time, setTime] = useState("");
  const [cost, setCost] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setLoading(true);
    try {
      const data: Partial<Activity> = { name, description, time };
      if (cost) {
        data.cost = Number(cost);
        data.currency = currency;
      }
      
      // 1. Create the activity
      const updated = await addActivity(itineraryId, dayId, data);
      
      // 2. If there's an image, find the newly created activity and upload
      if (file) {
        const newActivity = updated.days
          .find((d) => d._id === dayId)
          ?.activities.find((a) => a.name === name); 
          
        if (newActivity) {
          await uploadActivityImage(itineraryId, dayId, newActivity._id, file);
        }
      }
      
      onSuccess(updated);
    } catch {
      alert("Failed to add activity");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring";

  return (
    <form onSubmit={handleSubmit} className="mt-4 rounded-lg border border-border bg-background p-4 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold mb-1 block">Activity Name</label>
          <input required value={name} onChange={e => setName(e.target.value)} className={inputClass} placeholder="e.g. Visit the Pyramids" />
        </div>
        <div>
          <label className="text-xs font-semibold mb-1 block">Time (Optional)</label>
          <input type="time" value={time} onChange={e => setTime(e.target.value)} className={inputClass} />
        </div>
      </div>
      
      <div>
        <label className="text-xs font-semibold mb-1 block">Description (Optional)</label>
        <input value={description} onChange={e => setDescription(e.target.value)} className={inputClass} placeholder="Details..." />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold mb-1 block">Cost (Optional)</label>
          <input type="number" min="0" value={cost} onChange={e => setCost(e.target.value)} className={inputClass} placeholder="0.00" />
        </div>
        <div>
          <label className="text-xs font-semibold mb-1 block">Currency</label>
          <select value={currency} onChange={e => setCurrency(e.target.value)} className={inputClass} disabled={!cost}>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="EGP">EGP</option>
          </select>
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold mb-1 block">Image (Optional)</label>
        <ImageUploader onFileSelected={setFile} maxSizeMB={5} />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-semibold hover:underline" disabled={loading}>Cancel</button>
        <button type="submit" className="rounded-full bg-brand-maroon px-5 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={loading}>
          {loading ? "Saving..." : "Add Activity"}
        </button>
      </div>
    </form>
  );
}