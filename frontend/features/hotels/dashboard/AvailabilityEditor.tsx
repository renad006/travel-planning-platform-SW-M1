"use client";

import { api } from "@/lib/api";
import type { AvailabilityRange } from "../types";
import { RangeForm } from "./RangeForm";
import { SaveErrors, useSave } from "./use-save";

/** Add and change a room's bookable ranges; the backend rejects overlaps (HTL-04, HTL-05). */
export function AvailabilityEditor({
  hotelId,
  roomId,
  ranges,
  today,
}: {
  hotelId: string;
  roomId: string;
  ranges: AvailabilityRange[];
  today: string;
}) {
  const { busy, errors, save } = useSave();
  const path = `/api/hotels/${hotelId}/rooms/${roomId}/availability`;

  return (
    <div className="flex flex-col gap-4">
      {ranges.length === 0 && (
        <p className="text-sm text-brand-navy/80">No bookable dates yet, so guests cannot book this room.</p>
      )}
      {ranges.map((range) => (
        <RangeForm
          key={`${range._id}-${range.startDate}-${range.endDate}`}
          id={range._id}
          start={range.startDate.slice(0, 10)}
          end={range.endDate.slice(0, 10)}
          label="Save range"
          quiet
          busy={busy}
          onSubmit={(startDate, endDate) => {
            void save(() => api.patch(`${path}/${range._id}`, { startDate, endDate }), "Range saved.");
          }}
        />
      ))}
      <div className="border-t pt-4">
        <p className="mb-3 text-sm font-semibold">Add a bookable range</p>
        <RangeForm
          id="new-range"
          min={today}
          label="Add range"
          busy={busy}
          onSubmit={(startDate, endDate) => save(() => api.post(path, { startDate, endDate }), "Range added.")}
        />
      </div>
      <SaveErrors errors={errors} />
    </div>
  );
}
