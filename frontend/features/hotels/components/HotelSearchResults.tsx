import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { ApiError } from "@/lib/api";
import { serverGet } from "@/lib/api.server";
import type { Paginated } from "@/lib/types";
import { PagedNav } from "../dashboard/PagedNav";
import type { HotelSearchItem, HotelSearchQuery } from "../types";
import { HotelCard } from "./HotelCard";

// URL parameters for the filled-in fields only
const toParams = (query: HotelSearchQuery) =>
  new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1])));

/**
 * Hotel search results (HTL-11, HTL-12), a server component. Member 6 reuses it for ITN-25:
 * <HotelSearchResults cityId="cairo" checkIn="2026-12-01" checkOut="2026-12-04" />
 * Page links go to /hotels with the same search.
 */
export async function HotelSearchResults(query: HotelSearchQuery) {
  const request: HotelSearchQuery = { ...query, guests: query.guests ?? "1" };
  // HTL-11: a city or a country is required; say it in plain words before asking the backend
  if (!request.cityId && !request.countryCode) {
    return (
      <p role="alert" className="rounded-xl border border-destructive bg-card p-4 text-sm text-destructive">
        Choose a city or a country to search.
      </p>
    );
  }
  let result: Paginated<HotelSearchItem>;
  try {
    result = await serverGet<Paginated<HotelSearchItem>>(`/api/hotels/search?${toParams(request)}`, {
      auth: false,
    });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error; // backend unreachable: the error page handles it
    return (
      <ul role="alert" className="rounded-xl border border-destructive bg-card p-4 text-sm text-destructive">
        {error.messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    );
  }

  // the hotel page gets the whole search, so its "Back to search" returns to these results
  const stay = toParams(request);
  const searchPath = `/hotels?${toParams({ ...request, page: undefined })}`;

  return (
    <section aria-label="Search results" className="flex flex-col gap-4">
      {result.items.length === 0 ? (
        <EmptyState
          title={result.total === 0 ? "No hotels match this search" : "There is nothing on this page"}
          description={result.total === 0 ? "Try other dates, fewer guests or a wider price range." : undefined}
          action={
            result.total > 0 ? (
              <Link href={searchPath} className="text-sm font-semibold underline">
                Back to the first page
              </Link>
            ) : undefined
          }
        />
      ) : (
        <>
          <p className="text-sm font-medium">
            {result.total} {result.total === 1 ? "hotel" : "hotels"} found
          </p>
          {result.items.map((hotel) => (
            <HotelCard key={hotel._id} hotel={hotel} href={`/hotels/${hotel._id}?${stay}`} />
          ))}
        </>
      )}
      <PagedNav page={result.page} limit={result.limit} total={result.total} path={searchPath} />
    </section>
  );
}
