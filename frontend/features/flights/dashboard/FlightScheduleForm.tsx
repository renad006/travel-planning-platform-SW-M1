"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { flightsApi } from "../api";
import { AirportPicker } from "../components/AirportPicker";
import type { FlightDetails } from "../types";
import { Field, FormMessage, errorMessages, inputClass } from "./ui";

/** "2026-12-22T10:00:00.000+02:00" -> "2026-12-22T10:00" (value for <input type="datetime-local">). */
const toInput = (localIso: string) => localIso.slice(0, 16);

type Props =
  | { mode: "create"; flight?: undefined }
  | { mode: "edit"; flight: FlightDetails };

/**
 * FLT-02 + FLT-03 (create) and FLT-05 (edit a Scheduled flight).
 * Times are typed in each AIRPORT's local time; the backend converts them to UTC.
 * Airports are locked once the flight has any booking.
 */
export function FlightScheduleForm(props: Props) {
  const router = useRouter();
  const editing = props.mode === "edit";
  const f = props.flight;
  const airportsLocked = editing && !!f?.hasBookings;

  const [flightNumber, setFlightNumber] = useState("");
  const [origin, setOrigin] = useState(f?.origin.iataCode ?? "");
  const [destination, setDestination] = useState(f?.destination.iataCode ?? "");
  const [departureTime, setDepartureTime] = useState(f ? toInput(f.departure.local) : "");
  const [arrivalTime, setArrivalTime] = useState(f ? toInput(f.arrival.local) : "");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverErrors, setServerErrors] = useState<string[] | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setServerErrors(null);
    setSuccess(null);
    const number = flightNumber.replace(/[\s-]/g, "").toUpperCase();
    const errs: Record<string, string> = {};
    if (!editing && !/^[A-Z0-9]{2,8}$/.test(number)) errs.flightNumber = "2–8 letters/digits, e.g. MS701";
    if (!origin) errs.origin = "Choose the departure airport";
    if (!destination) errs.destination = "Choose the arrival airport";
    if (origin && destination && origin === destination) errs.destination = "Arrival airport must differ from departure";
    if (!departureTime) errs.departureTime = "Choose the departure date and time";
    if (!arrivalTime) errs.arrivalTime = "Choose the arrival date and time";
    // "arrival after departure" and "not in the past" depend on the two time zones: the backend checks them.
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      if (!editing) {
        const created = await flightsApi.createFlight({
          flightNumber: number,
          originAirport: origin,
          destinationAirport: destination,
          departureTime,
          arrivalTime,
        });
        // next step: add cabins (a flight without cabins never appears in search)
        router.push(`/dashboard/airline/flights/${created._id}?created=1`);
        return;
      }
      const airportsChanged = origin !== f!.origin.iataCode || destination !== f!.destination.iataCode;
      await flightsApi.updateFlight(f!._id, {
        // when airports change, the backend needs both times again; sending them always is simplest
        ...(airportsChanged ? { originAirport: origin, destinationAirport: destination } : {}),
        departureTime,
        arrivalTime,
      });
      setSuccess("Flight updated. Passengers with confirmed bookings are notified of time changes.");
      router.refresh();
    } catch (e) {
      setServerErrors(errorMessages(e)); // e.g. duplicate number on that date, arrival before departure
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {!editing && (
        <Field label="Flight number" hint="Unique for your airline on the same departure date" error={fieldErrors.flightNumber}>
          <input
            className={`${inputClass} uppercase sm:max-w-xs`}
            value={flightNumber}
            maxLength={12}
            aria-invalid={!!fieldErrors.flightNumber}
            onChange={(e) => setFlightNumber(e.target.value)}
          />
        </Field>
      )}

      {airportsLocked ? (
        <p className="rounded-md bg-muted p-3 text-sm">
          <span className="font-medium">
            {f!.origin.iataCode} → {f!.destination.iataCode}
          </span>{" "}
          · Airports can no longer be changed because this flight has bookings.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <AirportPicker label="Departure airport" value={origin} onChange={setOrigin} error={fieldErrors.origin} />
          <AirportPicker label="Arrival airport" value={destination} onChange={setDestination} error={fieldErrors.destination} />
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Departure" hint="Local time at the departure airport" error={fieldErrors.departureTime}>
          <input
            type="datetime-local"
            className={inputClass}
            value={departureTime}
            aria-invalid={!!fieldErrors.departureTime}
            onChange={(e) => setDepartureTime(e.target.value)}
          />
        </Field>
        <Field label="Arrival" hint="Local time at the arrival airport" error={fieldErrors.arrivalTime}>
          <input
            type="datetime-local"
            className={inputClass}
            value={arrivalTime}
            aria-invalid={!!fieldErrors.arrivalTime}
            onChange={(e) => setArrivalTime(e.target.value)}
          />
        </Field>
      </div>

      <FormMessage errors={serverErrors} success={success} />
      <Button type="submit" className="self-start" disabled={saving}>
        {saving ? "Saving…" : editing ? "Save changes" : "Create flight"}
      </Button>
    </form>
  );
}
