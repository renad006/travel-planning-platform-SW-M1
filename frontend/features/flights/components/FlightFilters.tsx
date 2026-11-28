"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { flightsApi } from "../api";
import { toQueryString } from "../search-params";
import type { AirlineSummary, FlightSearchParams, SortBy, SortOrder } from "../types";

const inputClass =
  "h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring";

/**
 * FLT-15: price min/max (inclusive), airline filter and sorting.
 * Every change keeps all other search params in the URL and goes back to page 1.
 */
export function FlightFilters({ params }: { params: FlightSearchParams }) {
  const router = useRouter();
  const [minPrice, setMinPrice] = useState(params.minPrice?.toString() ?? "");
  const [maxPrice, setMaxPrice] = useState(params.maxPrice?.toString() ?? "");
  const [error, setError] = useState<string | null>(null);
  const [airlines, setAirlines] = useState<AirlineSummary[]>([]);

  useEffect(() => {
    flightsApi
      .listAirlines()
      .then((res) => setAirlines(res.data))
      .catch(() => setAirlines([]));
  }, []);

  function go(changes: Partial<FlightSearchParams>) {
    router.push(`/flights?${toQueryString({ ...params, ...changes, page: 1 })}`);
  }

  function applyPrice(ev: FormEvent) {
    ev.preventDefault();
    const min = minPrice === "" ? undefined : Number(minPrice);
    const max = maxPrice === "" ? undefined : Number(maxPrice);
    if ((min !== undefined && (Number.isNaN(min) || min < 0)) || (max !== undefined && (Number.isNaN(max) || max < 0))) {
      setError("Prices must be 0 or more");
      return;
    }
    if (min !== undefined && max !== undefined && min > max) {
      setError("Minimum price cannot be greater than maximum price");
      return;
    }
    setError(null);
    go({ minPrice: min, maxPrice: max });
  }

  const sortValue = `${params.sortBy ?? "departureTime"}:${params.sortOrder ?? "asc"}`;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground lg:flex-row lg:items-start">
      <form onSubmit={applyPrice} noValidate className="flex flex-col gap-2">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Min price
            <input
              type="number"
              min={0}
              className={`${inputClass} w-28`}
              value={minPrice}
              aria-invalid={!!error}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Max price
            <input
              type="number"
              min={0}
              className={`${inputClass} w-28`}
              value={maxPrice}
              aria-invalid={!!error}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </label>
          <Button type="submit" variant="outline">
            Apply
          </Button>
        </div>
        {error && (
          <p
            role="alert"
            className="max-w-sm rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
          >
            ⚠ {error}
          </p>
        )}
      </form>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Airline
        <select
          className={inputClass}
          value={params.airlineId ?? ""}
          onChange={(e) => go({ airlineId: e.target.value || undefined })}
        >
          <option value="">All airlines</option>
          {airlines.map((a) => (
            <option key={a._id} value={a._id}>
              {a.name} ({a.iataCode})
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Sort by
        <select
          className={inputClass}
          value={sortValue}
          onChange={(e) => {
            const [sortBy, sortOrder] = e.target.value.split(":") as [SortBy, SortOrder];
            go({ sortBy, sortOrder });
          }}
        >
          <option value="departureTime:asc">Departure: earliest first</option>
          <option value="departureTime:desc">Departure: latest first</option>
          <option value="price:asc">Price: lowest first</option>
          <option value="price:desc">Price: highest first</option>
          <option value="duration:asc">Duration: shortest first</option>
          <option value="duration:desc">Duration: longest first</option>
        </select>
      </label>

    </div>
  );
}