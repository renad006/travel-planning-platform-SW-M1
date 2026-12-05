"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AirportPicker } from "@/features/flights/components/AirportPicker";
import { searchItineraryFlights } from "@/features/itineraries/api";
import { ApiError } from "@/lib/api";
import { EmptyState } from "@/components/ui/empty-state";

type FlightResultResponse = {
  outbound: { data: unknown[]; total: number };
  return: { data: unknown[]; total: number } | null;
};

export default function ItineraryFlightsPage() {
  const params = useParams();
  const itineraryId = params.id as string;
  
  const [origin, setOrigin] = useState("");
  const [results, setResults] = useState<FlightResultResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!origin) return;
    setLoading(true);
    setError(null);
    setResults(null);
    
    try {
      const res = await searchItineraryFlights(itineraryId, origin);
      setResults(res as FlightResultResponse);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.messages.join(", "));
      } else {
        setError("Failed to search flights");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-10 px-4 max-w-4xl">
      <div className="mb-8">
        <Link href={`/itineraries/${itineraryId}/edit`} className="text-sm text-muted-foreground hover:underline">
          &larr; Back to Itinerary Editor
        </Link>
        <h1 className="text-3xl font-bold text-foreground mt-2">Search Flights</h1>
        <p className="text-muted-foreground mt-1">
          Find flights to the city of your first day.
        </p>
      </div>

      <div className="bg-card border rounded-xl p-6 shadow-sm space-y-4 mb-8">
        <div className="max-w-sm">
          <AirportPicker
            label="Flying From"
            value={origin}
            onChange={setOrigin}
          />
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
        <div className="space-y-6">
          <h2 className="text-xl font-bold">Results</h2>
          
          {results.outbound.total === 0 ? (
            <EmptyState 
              title="No flights found" 
              description="There are no flights from this airport to your destination on these dates." 
            />
          ) : (
            <div className="space-y-4">
              <p className="text-sm font-medium">{results.outbound.total} outbound flights found</p>
              {/* 
                NOTE: Once Member 2 finalizes their <FlightCard /> or <FlightResults /> component, 
                we can drop it right here to display the real data! 
              */}
              <pre className="bg-muted p-4 rounded-xl text-xs overflow-auto">
                {JSON.stringify(results.outbound.data, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}