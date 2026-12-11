"use client";

import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import {
  addActivity,
  updateActivity,
  uploadActivityImage,
  getItinerary,
  errorText,
  Activity,
  ItineraryDetails,
} from "../api";

const MAX_IMAGES = 5;
const MAX_MB = 5;

export function ActivityForm({
  itineraryId,
  dayId,
  activity,
  onSuccess,
  onUpdated,
  onCancel,
}: {
  itineraryId: string;
  dayId: string;
  activity?: Activity;
  onSuccess: (updated: ItineraryDetails) => void;
  onUpdated?: (updated: ItineraryDetails) => void;
  onCancel: () => void;
}) {
  const isEdit = !!activity;
  const existingImages = activity?.images?.length ?? 0;

  const [name, setName] = useState(activity?.name ?? "");
  const [description, setDescription] = useState(activity?.description ?? "");
  const [time, setTime] = useState(activity?.time ?? "");
  const [cost, setCost] = useState(activity?.cost ? String(activity.cost) : "");
  const [currency, setCurrency] = useState(activity?.currency ?? "USD");
  const [files, setFiles] = useState<File[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    setError(null);
    for (const f of picked) {
      if (!f.type.startsWith("image/")) return setError(`${f.name} is not an image.`);
      if (f.size > MAX_MB * 1024 * 1024) return setError(`${f.name} is larger than ${MAX_MB} MB.`);
    }
    const merged = [...files, ...picked];
    if (existingImages + merged.length > MAX_IMAGES) {
      return setError(`An activity can have at most ${MAX_IMAGES} images.`);
    }
    setFiles(merged);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Activity name is required.");
    if (cost && Number(cost) < 0) return setError("Cost cannot be negative.");

    setLoading(true);
    setError(null);
    try {
      const data: Partial<Activity> = { name: name.trim(), description, time };
      if (cost) {
        data.cost = Number(cost);
        data.currency = currency;
      }

      let activityId = activity?._id;
      if (isEdit && activityId) {
        await updateActivity(itineraryId, dayId, activityId, data);
      } else {
        const created = await addActivity(itineraryId, dayId, data);
        activityId = created.days
          .find((d) => d._id === dayId)
          ?.activities.filter((a) => a.name === data.name)
          .pop()?._id;
      }

      // Upload every selected image (up to 5 per activity)
      const failed: string[] = [];
      if (activityId) {
        for (const f of files) {
          try {
            await uploadActivityImage(itineraryId, dayId, activityId, f);
          } catch {
            failed.push(f.name);
          }
        }
      }

      const latest = await getItinerary(itineraryId);
      if (failed.length > 0) {
        onUpdated?.(latest);
        setFiles([]);
        setError(`Saved, but these images failed to upload: ${failed.join(", ")}`);
      } else {
        onSuccess(latest);
      }
    } catch (err) {
      setError(errorText(err, isEdit ? "Failed to update activity" : "Failed to add activity"));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring";
  const canAddImages = existingImages + files.length < MAX_IMAGES;

  return (
    <form onSubmit={handleSubmit} className="mt-4 rounded-lg border border-border bg-background p-4 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold mb-1 block">Activity Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="e.g. Visit the Pyramids" />
        </div>
        <div>
          <label className="text-xs font-semibold mb-1 block">Time (Optional)</label>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold mb-1 block">Description (Optional)</label>
        <input value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} placeholder="Details..." />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold mb-1 block">Cost (Optional)</label>
          <input type="number" min="0" step="0.01" value={cost} onChange={(e) => setCost(e.target.value)} className={inputClass} placeholder="0.00" />
        </div>
        <div>
          <label className="text-xs font-semibold mb-1 block">Currency</label>
          <select value={currency} onChange={(e) => setCurrency(e.target.value)} className={inputClass} disabled={!cost}>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="EGP">EGP</option>
          </select>
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold mb-1 block">
          Images (Optional, up to {MAX_IMAGES} total, {MAX_MB} MB each)
        </label>
        <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={!canAddImages || loading}
            className="flex items-center gap-2 rounded-full border border-brand-tan px-4 py-2 text-sm font-semibold text-brand-maroon transition hover:bg-brand-tan/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus className="h-4 w-4" /> {files.length > 0 ? "Add more images" : "Add images"}
          </button>
          <span className="text-xs text-muted-foreground">
            {existingImages + files.length} / {MAX_IMAGES}{!canAddImages ? " (limit reached)" : ""}
          </span>
        </div>
        {files.length > 0 && (
          <ul className="mt-2 space-y-1">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex items-center justify-between rounded bg-muted/30 px-2 py-1 text-xs">
                <span className="truncate">{f.name}</span>
                <button type="button" onClick={() => { setFiles(files.filter((_, j) => j !== i)); setError(null); }} className="ml-2 text-destructive hover:underline">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && <p className="text-sm font-medium text-destructive">{error}</p>}

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-semibold hover:underline" disabled={loading}>Cancel</button>
        <button type="submit" className="rounded-full bg-brand-maroon px-5 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={loading}>
          {loading ? "Saving..." : isEdit ? "Save Activity" : "Add Activity"}
        </button>
      </div>
    </form>
  );
}
