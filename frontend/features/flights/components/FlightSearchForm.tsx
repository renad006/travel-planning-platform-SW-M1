"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { todayIso } from "../format";
import { toQueryString } from "../search-params";
import { CABIN_CLASSES, type CabinClass, type FlightSearchParams } from "../types";
import { AirportPicker } from "./AirportPicker";

type Props = {
  /** Prefill (from the URL, or from Member 6's itinerary for ITN-26). */
  defaultValues?: Partial<FlightSearchParams>;
  /** If given, called instead of navigating to /flights?... (Member 6 can show results in place). */
  onSearch?: (params: FlightSearchParams) => void;
  /** "card" = original boxed form (default). "bar" = hotel-style search bar for the /flights page. */
  variant?: "card" | "bar";
};

type Errors = Partial<Record<"origin" | "destination" | "departureDate" | "returnDate" | "passengers", string>>;

const inputBase =
  "rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring";
const inputClass = `h-10 ${inputBase}`;
const inputBar = `h-10 ${inputBase} lg:h-7 lg:border-0 lg:bg-transparent lg:px-0`;
const barLabel = "flex flex-col gap-1 text-sm font-semibold text-foreground lg:gap-0 lg:text-brand-navy";

/**
 * Passenger count input (FLT-12). While typing it shows the raw text so the field can be
 * cleared and retyped; the value is clamped to min..9 as it changes and the text is reset on blur.
 */
function CountInput({
  value,
  set,
  min,
  className,
}: {
  value: number;
  set: (n: number) => void;
  min: number;
  className: string;
}) {
  const [text, setText] = useState<string | null>(null);
  return (
    <input
      type="number"
      min={min}
      max={9}
      className={className}
      value={text ?? value}
      onChange={(e) => {
        const raw = e.target.value;
        setText(raw);
        if (raw !== "") set(Math.max(min, Math.min(9, Math.trunc(Number(raw)))));
      }}
      onBlur={() => setText(null)}
    />
  );
}

/** FLT-11 (route, date, one-way / round trip, cabin) + FLT-12 (passenger types and counts). */
export function FlightSearchForm({ defaultValues = {}, onSearch, variant = "card" }: Props) {
  const router = useRouter();
  const [origin, setOrigin] = useState(defaultValues.origin ?? "");
  const [destination, setDestination] = useState(defaultValues.destination ?? "");
  const [roundTrip, setRoundTrip] = useState(!!defaultValues.returnDate);
  const [departureDate, setDepartureDate] = useState(defaultValues.departureDate ?? "");
  const [returnDate, setReturnDate] = useState(defaultValues.returnDate ?? "");
  const [adults, setAdults] = useState(defaultValues.adults ?? 1);
  const [children, setChildren] = useState(defaultValues.children ?? 0);
  const [infants, setInfants] = useState(defaultValues.infants ?? 0);
  const [cabinClass, setCabinClass] = useState<CabinClass | "">(defaultValues.cabinClass ?? "");
  const [errors, setErrors] = useState<Errors>({});

  // Frontend checks are extra help; the backend stays the authority (GEN-13).
  function validate(): Errors {
    const e: Errors = {};
    const today = todayIso();
    if (!origin) e.origin = "Choose a departure airport";
    if (!destination) e.destination = "Choose an arrival airport";
    if (origin && destination && origin === destination) e.destination = "Arrival must differ from departure";
    if (!departureDate) e.departureDate = "Choose a departure date";
    else if (departureDate < today) e.departureDate = "Departure date cannot be in the past";
    if (roundTrip) {
      if (!returnDate) e.returnDate = "Choose a return date";
      else if (departureDate && returnDate < departureDate) e.returnDate = "Return cannot be before departure";
    }
    if (adults < 1) e.passengers = "At least one adult is required";
    else if (infants > adults) e.passengers = "Each infant needs an adult: infants cannot exceed adults";
    return e;
  }

  function submit(ev: FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    const params: FlightSearchParams = {
      origin,
      destination,
      departureDate,
      returnDate: roundTrip ? returnDate : undefined,
      adults,
      children,
      infants,
      cabinClass: cabinClass || undefined,
      // keep the filters/sort already chosen on the results page (FLT-15)
      minPrice: defaultValues.minPrice,
      maxPrice: defaultValues.maxPrice,
      airlineId: defaultValues.airlineId,
      sortBy: defaultValues.sortBy,
      sortOrder: defaultValues.sortOrder,
      page: 1,
    };
    if (onSearch) onSearch(params);
    else router.push(`/flights?${toQueryString(params)}`);
  }

  const counter = (label: string, hint: string, value: number, set: (n: number) => void, min: number) => (
    <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
      {label} <span className="text-xs font-normal text-muted-foreground">{hint}</span>
      <CountInput min={min} value={value} set={set} className={inputClass} />
    </label>
  );

  /* ---------- search-bar look (same layout as the hotel search) ---------- */
  if (variant === "bar") {
    const messages = Object.values(errors);
    const compact = (label: string, hint: string, value: number, set: (n: number) => void, min: number) => (
      <label className="flex flex-col gap-1 text-sm font-semibold text-brand-navy">
        <span>
          {label} <span className="text-xs font-normal text-muted-foreground">{hint}</span>
        </span>
        <CountInput min={min} value={value} set={set} className={`h-9 w-24 ${inputBase} font-normal`} />
      </label>
    );

    return (
      <form
        onSubmit={submit}
        noValidate
        className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-md sm:p-5"
      >
        <fieldset className="inline-flex w-fit rounded-full bg-muted p-1 text-sm font-semibold">
          <legend className="sr-only">Trip type</legend>
          {[
            { label: "One-way", value: false },
            { label: "Round trip", value: true },
          ].map((o) => (
            <label key={o.label} className="relative cursor-pointer">
              <input
                type="radio"
                name="tripType"
                className="peer sr-only"
                checked={roundTrip === o.value}
                onChange={() => setRoundTrip(o.value)}
              />
              <span className="block rounded-full px-4 py-1.5 text-muted-foreground peer-checked:bg-brand-navy peer-checked:text-card peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                {o.label}
              </span>
            </label>
          ))}
        </fieldset>

        {/* On laptops the fields lose their boxes and sit side by side, separated by lines. */}
        <div
          className={`grid grid-cols-2 items-end gap-3 lg:items-center lg:gap-0 lg:rounded-full lg:border lg:border-border lg:bg-background lg:py-3 lg:pr-3 lg:pl-2 lg:[&>:not(button)]:border-r lg:[&>:not(button)]:px-4 ${
            roundTrip ? "lg:grid-cols-[repeat(5,minmax(0,1fr))_auto]" : "lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]"
          }`}
        >
          <div className="col-span-2 lg:col-span-1">
            <AirportPicker bar hideError label="From" value={origin} onChange={setOrigin} error={errors.origin} />
          </div>
          <div className="col-span-2 lg:col-span-1">
            <AirportPicker bar hideError label="To" value={destination} onChange={setDestination} error={errors.destination} />
          </div>
          <label className={`${barLabel} ${roundTrip ? "" : "col-span-2 lg:col-span-1"}`}>
            Departure
            <input
              type="date"
              min={todayIso()}
              className={inputBar}
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              aria-invalid={!!errors.departureDate}
            />
          </label>
          {roundTrip && (
            <label className={barLabel}>
              Return
              <input
                type="date"
                min={departureDate || todayIso()}
                className={inputBar}
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                aria-invalid={!!errors.returnDate}
              />
            </label>
          )}
          <label className={`${barLabel} col-span-2 lg:col-span-1`}>
            Cabin
            <select
              className={inputBar}
              value={cabinClass}
              onChange={(e) => setCabinClass(e.target.value as CabinClass | "")}
            >
              <option value="">Any cabin</option>
              {CABIN_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <Button
            type="submit"
            size="lg"
            className="col-span-2 h-11 bg-brand-maroon text-card hover:bg-brand-maroon/90 lg:col-span-1 lg:ml-3 lg:size-12 lg:rounded-full lg:p-0"
          >
            <span className="lg:sr-only">Search flights</span>
            <ArrowRight aria-hidden strokeWidth={3} className="hidden size-6 lg:block" />
          </Button>
        </div>

        <div className="flex flex-wrap items-end gap-4 border-t pt-4">
          {compact("Adults", "12+ years", adults, setAdults, 1)}
          {compact("Children", "2-11 years", children, setChildren, 0)}
          {compact("Infants", "under 2, on an adult's lap", infants, setInfants, 0)}
        </div>

        {messages.length > 0 && (
          <ul
            role="alert"
            className="flex flex-col gap-1 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
          >
            {messages.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}
      </form>
    );
  }

  /* ---------- original boxed form (used by Member 6 for ITN-26) ---------- */
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground shadow-sm">
      <fieldset className="flex gap-4 text-sm">
        <legend className="sr-only">Trip type</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name="tripType" checked={!roundTrip} onChange={() => setRoundTrip(false)} /> One-way
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="tripType" checked={roundTrip} onChange={() => setRoundTrip(true)} /> Round trip
        </label>
      </fieldset>

      <div className="grid gap-4 md:grid-cols-2">
        <AirportPicker label="From" value={origin} onChange={setOrigin} error={errors.origin} />
        <AirportPicker label="To" value={destination} onChange={setDestination} error={errors.destination} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
          Departure date
          <input
            type="date"
            min={todayIso()}
            className={inputClass}
            value={departureDate}
            onChange={(e) => setDepartureDate(e.target.value)}
            aria-invalid={!!errors.departureDate}
          />
          {errors.departureDate && <span role="alert" className="text-sm font-medium text-destructive">{errors.departureDate}</span>}
        </label>
        {roundTrip && (
          <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
            Return date
            <input
              type="date"
              min={departureDate || todayIso()}
              className={inputClass}
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              aria-invalid={!!errors.returnDate}
            />
            {errors.returnDate && <span role="alert" className="text-sm font-medium text-destructive">{errors.returnDate}</span>}
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
          Cabin
          <select className={inputClass} value={cabinClass} onChange={(e) => setCabinClass(e.target.value as CabinClass | "")}>
            <option value="">Any cabin</option>
            {CABIN_CLASSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {counter("Adults", "12+ years", adults, setAdults, 1)}
        {counter("Children", "2-11 years", children, setChildren, 0)}
        {counter("Infants", "under 2, on an adult's lap", infants, setInfants, 0)}
      </div>
      {errors.passengers && <p role="alert" className="text-sm font-medium text-destructive">{errors.passengers}</p>}

      <Button type="submit" className="self-start">
        Search flights
      </Button>
    </form>
  );
}