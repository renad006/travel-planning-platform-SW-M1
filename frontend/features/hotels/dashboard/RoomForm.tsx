"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { api } from "@/lib/api";
import { formActions, redButton } from "../styles";
import type { Room } from "../types";
import { field } from "./fields";
import { roomErrors, type RoomValues } from "./room-input";
import { SaveErrors, useSave } from "./use-save";

const blank: RoomValues = { name: "", type: "", beds: "1", maxOccupancy: "2", pricePerNight: "" };

/** Adds a room (HTL-03), or edits beds, occupancy and price of an existing one (HTL-05). */
export function RoomForm({ hotelId, room }: { hotelId: string; room?: Room }) {
  const { busy, errors, save } = useSave();
  const [values, setValues] = useState<RoomValues>(() =>
    room
      ? {
          name: room.name,
          type: room.type,
          beds: String(room.beds),
          maxOccupancy: String(room.maxOccupancy),
          pricePerNight: String(room.pricePerNight),
        }
      : blank,
  );
  const [problems, setProblems] = useState<Partial<RoomValues>>({});

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = roomErrors(values, !room);
    setProblems(found);
    if (Object.keys(found).length > 0) return;
    const numbers = {
      beds: Number(values.beds),
      maxOccupancy: Number(values.maxOccupancy),
      pricePerNight: Number(values.pricePerNight),
    };
    if (room) {
      await save(() => api.patch(`/api/hotels/${hotelId}/rooms/${room._id}`, numbers), "Room saved.");
      return;
    }
    const body = { name: values.name, type: values.type, ...numbers };
    if (await save(() => api.post(`/api/hotels/${hotelId}/rooms`, body), "Room added.")) setValues(blank);
  }

  const input = (name: keyof RoomValues, label: string, mode: "text" | "numeric" | "decimal" = "text") => (
    <FormField label={label} htmlFor={`room-${name}`} required error={problems[name]}>
      <input
        id={`room-${name}`}
        inputMode={mode}
        maxLength={50}
        value={values[name]}
        onChange={(e) => setValues({ ...values, [name]: e.target.value })}
        className={field}
      />
    </FormField>
  );

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-3">
      {!room && input("name", "Name or number")}
      {!room && input("type", "Type")}
      {input("beds", "Beds", "numeric")}
      {input("maxOccupancy", "Maximum guests", "numeric")}
      {input("pricePerNight", "Price per night (USD)", "decimal")}
      <div className="flex flex-col gap-3 sm:col-span-3">
        <SaveErrors errors={errors} />
        <div className={formActions}>
          <Button type="submit" size="lg" className={`h-11 px-7 ${redButton}`} disabled={busy}>
            {busy ? "Saving…" : room ? "Save room" : "Add room"}
          </Button>
        </div>
      </div>
    </form>
  );
}
