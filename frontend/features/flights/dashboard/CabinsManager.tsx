"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { flightsApi } from "../api";
import { formatMoney } from "../format";
import { CABIN_CLASSES, type CabinClass, type FlightCabin, type FlightDetails } from "../types";
import { FormMessage, errorMessages, inputClass } from "./ui";

type Values = { totalSeats: string; price: string; freeBags: string; maxWeightKg: string };
type Errors = Partial<Record<keyof Values, string>>;

const empty: Values = { totalSeats: "", price: "", freeBags: "", maxWeightKg: "" };

/** Same rules as the backend DTOs (FLT-04, FLT-05). minSeats = seats already held or booked. */
function validate(v: Values, minSeats = 1): Errors {
  const e: Errors = {};
  const seats = Number(v.totalSeats);
  const price = Number(v.price);
  const bags = Number(v.freeBags);
  const kg = Number(v.maxWeightKg);
  if (v.totalSeats === "" || !Number.isInteger(seats) || seats < 1) e.totalSeats = "Whole number, at least 1";
  else if (seats < minSeats) e.totalSeats = `Cannot be below ${minSeats} (seats already held or booked)`;
  if (v.price === "" || !Number.isFinite(price) || price <= 0) e.price = "Greater than 0";
  else if (Math.round(price * 100) !== price * 100) e.price = "At most 2 decimals";
  if (v.freeBags === "" || !Number.isInteger(bags) || bags < 0) e.freeBags = "Whole number, 0 or more";
  if (v.maxWeightKg === "" || !Number.isFinite(kg) || kg <= 0) e.maxWeightKg = "Greater than 0";
  return e;
}

function toBody(v: Values) {
  return {
    totalSeats: Number(v.totalSeats),
    price: Number(v.price),
    freeBags: Number(v.freeBags),
    maxWeightKg: Number(v.maxWeightKg),
  };
}

function Inputs({ v, e, set }: { v: Values; e: Errors; set: (p: Partial<Values>) => void }) {
  const cell = (key: keyof Values, label: string, step: string) => (
    <label className="flex flex-col gap-1 text-xs font-medium">
      {label}
      <input
        type="number"
        min={0}
        step={step}
        className={`${inputClass} w-28`}
        value={v[key]}
        aria-invalid={!!e[key]}
        onChange={(ev) => set({ [key]: ev.target.value } as Partial<Values>)}
      />
      {e[key] && <span className="font-medium text-destructive">⚠ {e[key]}</span>}
    </label>
  );
  return (
    <div className="flex flex-wrap items-start gap-3">
      {cell("totalSeats", "Seats", "1")}
      {cell("price", "Price (USD)", "0.01")}
      {cell("freeBags", "Free bags", "1")}
      {cell("maxWeightKg", "Max kg per bag", "0.1")}
    </div>
  );
}

function CabinRow({ flightId, cabin, editable }: { flightId: string; cabin: FlightCabin; editable: boolean }) {
  const router = useRouter();
  const minSeats = cabin.totalSeats - cabin.availableSeats; // held + booked
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState<Values>({
    totalSeats: String(cabin.totalSeats),
    price: String(cabin.price),
    freeBags: String(cabin.freeBags),
    maxWeightKg: String(cabin.maxWeightKg),
  });
  const [e, setE] = useState<Errors>({});
  const [serverErrors, setServerErrors] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(ev: FormEvent) {
    ev.preventDefault();
    const errs = validate(v, Math.max(1, minSeats));
    setE(errs);
    setServerErrors(null);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      await flightsApi.updateCabin(flightId, cabin.cabinId, toBody(v));
      setEditing(false);
      router.refresh();
    } catch (err) {
      setServerErrors(errorMessages(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold">{cabin.cabinClass}</p>
          <p className="text-sm text-muted-foreground">
            {formatMoney(cabin.price)} · {cabin.availableSeats} of {cabin.totalSeats} seats free · {cabin.freeBags} free bag
            {cabin.freeBags === 1 ? "" : "s"}, max {cabin.maxWeightKg} kg
            {minSeats > 0 && ` · ${minSeats} held or booked`}
          </p>
        </div>
        {editable && !editing && (
          <Button type="button" variant="outline" onClick={() => setEditing(true)}>
            Edit
          </Button>
        )}
      </div>
      {/* a cancelled/departed flight never shows the edit form, even if it was open before */}
      {editable && editing && (
        <form onSubmit={save} noValidate className="flex flex-col gap-3">
          <Inputs v={v} e={e} set={(p) => setV((old) => ({ ...old, ...p }))} />
          <p className="text-xs text-muted-foreground">A new price applies to new bookings only; existing bookings keep their price.</p>
          <FormMessage errors={serverErrors} />
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save cabin"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </li>
  );
}

/** FLT-04 (add cabins, each class at most once) + FLT-05 (edit price / seats, never below held + booked). */
export function CabinsManager({ flight, editable }: { flight: FlightDetails; editable: boolean }) {
  const router = useRouter();
  const used = new Set(flight.cabins.map((c) => c.cabinClass));
  const free = CABIN_CLASSES.filter((c) => !used.has(c));
  const [cabinClass, setCabinClass] = useState<CabinClass | "">(free[0] ?? "");
  const [v, setV] = useState<Values>(empty);
  const [e, setE] = useState<Errors>({});
  const [serverErrors, setServerErrors] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  // always a class that is still free (the list shrinks after each added cabin)
  const selected: CabinClass | "" = cabinClass && free.includes(cabinClass) ? cabinClass : (free[0] ?? "");

  async function add(ev: FormEvent) {
    ev.preventDefault();
    const errs = validate(v);
    setE(errs);
    setServerErrors(null);
    if (!selected || Object.keys(errs).length) return;
    setSaving(true);
    try {
      await flightsApi.addCabin(flight._id, { cabinClass: selected, ...toBody(v) });
      setV(empty);
      setCabinClass("");
      router.refresh();
    } catch (err) {
      setServerErrors(errorMessages(err)); // e.g. 409 "This flight already has a Economy cabin"
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {flight.cabins.length === 0 ? (
        <EmptyState title="No cabins yet" description="Add at least one: flights without cabins do not appear in search." />
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {flight.cabins.map((c) => (
            <CabinRow key={c.cabinId} flightId={flight._id} cabin={c} editable={editable} />
          ))}
        </ul>
      )}

      {editable && free.length > 0 && (
        <form onSubmit={add} noValidate className="flex flex-col gap-3 rounded-lg border border-border p-4">
          <p className="font-medium">Add a cabin</p>
          <label className="flex flex-col gap-1 text-xs font-medium">
            Cabin class
            <select
              className={`${inputClass} w-48`}
              value={selected}
              onChange={(ev) => setCabinClass(ev.target.value as CabinClass)}
            >
              {free.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <Inputs v={v} e={e} set={(p) => setV((old) => ({ ...old, ...p }))} />
          <FormMessage errors={serverErrors} />
          <Button type="submit" className="self-start" disabled={saving}>
            {saving ? "Adding…" : "Add cabin"}
          </Button>
        </form>
      )}
      {editable && free.length === 0 && (
        <p className="text-sm text-muted-foreground">All four cabin classes are already on this flight.</p>
      )}
    </div>
  );
}