"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { createItinerary } from "@/features/itineraries/api";

export default function CreateItineraryPage() {
  const router = useRouter();
  
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [availableCountries, setAvailableCountries] = useState<{id: string, name: string}[]>([]);
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get<{ data: Record<string, string>[] }>("/api/countries")
      .then((res) => {
        const list = Array.isArray(res) ? res : res.data || [];
        // Changed 'any' to 'Record<string, string>'
        setAvailableCountries(list.map((c: Record<string, string>) => ({ id: c.name || c.id, name: c.name })));
      })
      .catch((err) => console.error("Failed to load countries", err));
  }, []);

  const toggleCountry = (countryName: string) => {
    setSelectedCountries(prev => 
      prev.includes(countryName) 
        ? prev.filter(c => c !== countryName)
        : [...prev, countryName]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) return setError("Title is required.");
    if (!startDate) return setError("Start date is required.");
    if (selectedCountries.length === 0) return setError("Select at least one country.");

    setLoading(true);
    try {
      await createItinerary({
        title,
        startDate: new Date(startDate).toISOString(),
        countries: selectedCountries,
      });
      router.push("/itineraries");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.messages.join(", "));
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring";
  const buttonClass = "inline-flex items-center justify-center rounded-full bg-brand-maroon px-6 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50";

  return (
    <div className="container mx-auto py-10 px-4 max-w-2xl">
      <div className="mb-8">
        <Link href="/itineraries" className="text-sm text-muted-foreground hover:underline">
          &larr; Back to My Itineraries
        </Link>
        <h1 className="text-3xl font-bold text-foreground mt-2">Create Itinerary</h1>
        <p className="text-muted-foreground mt-1">Start planning your next trip.</p>
      </div>

      {error && (
        <div className="mb-6 rounded-md bg-destructive/15 p-3 text-sm font-medium text-destructive">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="space-y-2">
          <label className="text-sm font-semibold">Trip Title</label>
          <input
            type="text"
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Summer in Europe"
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold">Countries</label>
          <div className="flex flex-wrap gap-2 mt-2">
            {availableCountries.length === 0 ? (
              <span className="text-sm text-muted-foreground">Loading countries...</span>
            ) : (
              availableCountries.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCountry(c.name)}
                  className={`rounded-full border px-4 py-1.5 text-sm transition ${
                    selectedCountries.includes(c.name)
                      ? "bg-brand-maroon text-white border-brand-maroon"
                      : "border-border bg-background hover:bg-brand-tan/20"
                  }`}
                >
                  {c.name}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button type="submit" disabled={loading} className={buttonClass}>
            {loading ? "Creating..." : "Create Itinerary"}
          </button>
        </div>
      </form>
    </div>
  );
}