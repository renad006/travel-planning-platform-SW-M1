import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";
import { ApiError } from "@/lib/api";
import { serverGet } from "@/lib/api.server";
import { FlightFilters } from "@/features/flights/components/FlightFilters";
import { FlightResults } from "@/features/flights/components/FlightResults";
import { FlightSearchForm } from "@/features/flights/components/FlightSearchForm";
import { FlightsHero } from "@/features/flights/components/FlightsHero";
import { parseSearchParams, toApiParams, toQueryString } from "@/features/flights/search-params";
import type { SearchResponse } from "@/features/flights/types";

export const metadata: Metadata = {
  title: "Search flights",
  description: "Search one-way and round-trip flights by route, date, passengers and cabin class.",
};

// Dynamic SSR (rendering table): results depend on the query and on live seat counts.
export const dynamic = "force-dynamic";

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** FLT-11, FLT-12, FLT-15: all search values live in the URL. */
export default async function FlightsSearchPage({ searchParams }: PageProps) {
  const params = parseSearchParams(await searchParams);

  let data: SearchResponse | null = null;
  let errors: string[] | null = null;
  if (params) {
    try {
      data = await serverGet<SearchResponse>("/api/flights/search", { params: toApiParams(params) });
    } catch (e) {
      // 400 = invalid search (e.g. more infants than adults): show the backend's message.
      if (e instanceof ApiError && e.statusCode < 500) errors = e.messages;
      else throw e; // anything else goes to error.tsx
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <FlightsHero
          title="Find your flight"
          subtitle="Search one-way or round-trip flights by route, date, passengers and cabin."
        />
        {/* overlaps the lower edge of the header; key resets the form when the URL changes (back/forward) */}
        <div className="relative -mt-10 px-3 lg:px-8">
          <FlightSearchForm
            key={params ? toQueryString(params) : "empty"}
            defaultValues={params ?? undefined}
            variant="bar"
          />
        </div>
      </div>

      {params ? (
        <div className="grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <FlightFilters key={`filters-${toQueryString(params)}`} params={params} />
          <FlightResults params={params} initialData={data} initialErrors={errors} syncUrl />
        </div>
      ) : (
        <EmptyState title="Choose your route, date and passengers to see available flights." />
      )}
    </main>
  );
}