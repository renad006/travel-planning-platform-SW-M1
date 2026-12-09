"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AirportPicker } from "@/features/flights/components/AirportPicker";
import {
  getItinerary,
  searchItineraryFlights,
  errorText,
  ItineraryDetails,
} from "@/features/itineraries/api";
import type { SearchFlight, SearchResponse } from "@/features/flights/types";
import { EmptyState } from "@/components/ui/empty-state";

const DAY_MS = 24 * 60 * 60 * 1000;

const showDate = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

const when = (local: string) => local.replace("T", " ").slice(0, 16);

const duration = (m: number) => `${Math.floor(m / 60)}h ${m % 60}m`;

function FlightRow({ f }: { f: SearchFlight }) {
  return (
    <Link
      href={`/flights/${f._id}`}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <p className="font-semibold">
          {f.airline.name} <span className="text-muted-foreground">&middot; {f.flightNumber}</span>
        </p>
        <p className="mt-1 text-sm">
          {f.origin.iataCode} {when(f.departure.local)} &rarr; {f.destination.iataCode} {when(f.arrival.local)}
        </p>
        <p className="text-xs text-muted-foreground">{duration(f.durationMinutes)}</p>
      </div>
      <p className="text-lg font-bold text-brand-maroon">
        from USD {f.minPrice.toFixed(2)}
      </p>
    </Link>
  );
}

function Leg({ title, subtitle, flights, total }: { title: string; subtitle: string; flights: SearchFlight[]; total: number }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {total === 0 ? (
        <EmptyState title="No flights found" description="There are no flights for this leg on this date." />
      ) : (
        <>
          <p className="text-sm font-medium">{total} flights found</p>
          <div className="space-y-3">
            {flights.map((f) => (
              <FlightRow key={f._id} f={f} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default function ItineraryFlightsPage() {
  const params = useParams();
  const itineraryId = params.id as string;

  const [itinerary, setItinerary] = useState<ItineraryDetails | null>(null);
  const [origin, setOrigin] = useState("");
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getItinerary(itineraryId)
      .then((d) => { if (active) setItinerary(d); })
      .catch(() => { /* the search shows its own error */ });
    return () => { active = false; };
  }, [itineraryId]);

  // Same dates as the backend: depart on the start date, return on the last day
  const days = itinerary?.days ?? [];
  const firstCity = days[0]?.city;
  const lastCity = days[days.length - 1]?.city;
  const startMs = itinerary ? new Date(itinerary.startDate).getTime() : 0;
  const departMs = startMs;
  const returnMs = days.length > 1 ? startMs + (days[days.length - 1].dayNumber - 1) * DAY_MS : null;
  const roundTrip = returnMs !== null;

  const handleSearch = async () => {
    if (!origin) return;
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const res = await searchItineraryFlights(itineraryId, origin);
      setResults(res as SearchResponse);
    } catch (err) {
      const msg = errorText(err, "Failed to search flights");
      setError(
        msg.toLowerCase().includes("must be different")
          ? `Choose an airport outside ${firstCity ?? "your destination city"}. You can't fly from the city you are flying to.`
          : msg,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-10 px-4 max-w-4xl">
      <div className="mb-6">
        <Link href={`/itineraries/${itineraryId}/edit`} className="text-sm text-muted-foreground hover:underline">
          &larr; Back to Itinerary Editor
        </Link>
        <h1 className="text-3xl font-bold text-foreground mt-2">
          {firstCity ? `Flights to ${firstCity}` : "Search Flights"}
        </h1>
      </div>

      {itinerary && days.length > 0 && (
        <div className="mb-6 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Trip type</p>
              <p className="mt-1 font-semibold">{roundTrip ? "Round trip" : "One way"}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Outbound</p>
              <p className="mt-1 font-semibold">{showDate(departMs)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Return</p>
              <p className="mt-1 font-semibold">{returnMs !== null ? showDate(returnMs) : "Not needed (1-day trip)"}</p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-card border rounded-xl p-6 shadow-sm space-y-4 mb-8">
        <div className="max-w-sm">
          <AirportPicker label="Flying From" value={origin} onChange={setOrigin} />
        </div>
        <button
          onClick={handleSearch}
          disabled={!origin || loading}
          className="rounded-full bg-brand-maroon px-6 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Searching..." : "Search Flights"}
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-destructive bg-destructive/10 text-destructive text-sm font-medium mb-6">
          {error}
        </div>
      )}

      {results && (
        <div className="space-y-8">
          <Leg
            title="Outbound"
            subtitle={`${origin} to ${firstCity ?? "destination"} on ${showDate(departMs)}`}
            flights={results.outbound.data}
            total={results.outbound.total}
          />
          {results.return && (
            <Leg
              title="Return"
              subtitle={`${firstCity ?? "destination"} to ${origin}${returnMs !== null ? ` on ${showDate(returnMs)}` : ""}${lastCity ? ` (end of trip in ${lastCity})` : ""}`}
              flights={results.return.data}
              total={results.return.total}
            />
          )}
        </div>
      )}
    </div>
  );
}