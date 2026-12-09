import Link from "next/link";
import { serverGet } from "@/lib/api.server";
import { ItineraryDetails } from "@/features/itineraries/api";
import { notFound, redirect } from "next/navigation";
import { ApiError } from "@/lib/api";
import { HotelCard } from "@/features/hotels/components/HotelCard";
import { EmptyState } from "@/components/ui/empty-state";
import { PagedNav } from "@/features/hotels/dashboard/PagedNav";
import type { HotelSearchItem } from "@/features/hotels/types";
import type { Paginated } from "@/lib/types";

const DAY_MS = 24 * 60 * 60 * 1000;

const showDate = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

const isoDate = (ms: number) => new Date(ms).toISOString().split("T")[0];

export default async function ItineraryHotelsPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ dayId?: string; guests?: string }>;
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const dayId = searchParams.dayId;
  const guests = Number(searchParams.guests) || 2;

  if (!dayId) return notFound();

  let itinerary: ItineraryDetails;
  try {
    itinerary = await serverGet<ItineraryDetails>(`/api/itineraries/${params.id}`);
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 401) redirect("/login");
    return notFound();
  }

  const days = itinerary.days;
  const idx = days.findIndex((d) => d._id === dayId);
  if (idx === -1) return notFound();
  const day = days[idx];

  // Same rule as the backend: the stay covers the consecutive days spent in this city
  let s = idx;
  while (s > 0 && days[s - 1].city === day.city) s--;
  let e = idx;
  while (e < days.length - 1 && days[e + 1].city === day.city) e++;

  const startMs = new Date(itinerary.startDate).getTime();
  const checkInMs = startMs + (days[s].dayNumber - 1) * DAY_MS;
  const checkOutMs = startMs + days[e].dayNumber * DAY_MS;
  const nights = days[e].dayNumber - days[s].dayNumber + 1;

  let result: Paginated<HotelSearchItem> | null = null;
  let errorMsg = "";

  try {
    result = await serverGet<Paginated<HotelSearchItem>>(
      `/api/itineraries/${params.id}/hotels?dayId=${dayId}&guests=${guests}&rooms=1`,
    );
  } catch (error) {
    errorMsg = error instanceof ApiError ? error.messages.join(", ") : "Failed to load hotels";
  }

  const hotelHref = (id: string) =>
    `/hotels/${id}?checkIn=${isoDate(checkInMs)}&checkOut=${isoDate(checkOutMs)}&guests=${guests}`;

  return (
    <div className="container mx-auto py-10 px-4 max-w-4xl">
      <div className="mb-6">
        <Link href={`/itineraries/${itinerary.id}/edit`} className="text-sm text-muted-foreground hover:underline">
          &larr; Back to Itinerary Editor
        </Link>
        <h1 className="text-3xl font-bold text-foreground mt-2">Hotels in {day.city}</h1>
      </div>

      <div className="mb-8 rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Check-in</p>
            <p className="mt-1 font-semibold">{showDate(checkInMs)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Check-out</p>
            <p className="mt-1 font-semibold">{showDate(checkOutMs)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Stay</p>
            <p className="mt-1 font-semibold">
              {nights} {nights === 1 ? "night" : "nights"} in {day.city}
            </p>
          </div>
        </div>

        <form method="get" className="mt-4 flex flex-wrap items-end gap-3 border-t border-border/50 pt-4">
          <input type="hidden" name="dayId" value={dayId} />
          <label className="text-sm font-semibold">
            Guests
            <select
              name="guests"
              defaultValue={String(guests)}
              className="ml-2 rounded-md border border-input bg-background px-2 py-1 text-sm"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="rounded-full bg-brand-maroon px-5 py-1.5 text-sm font-semibold text-white">
            Update
          </button>
        </form>
      </div>

      {errorMsg ? (
        <div className="p-6 rounded-xl border border-destructive bg-destructive/10 text-destructive">
          <h3 className="font-bold text-lg">Error Searching Hotels</h3>
          <p className="mt-1">{errorMsg}</p>
        </div>
      ) : result && result.items.length > 0 ? (
        <div className="space-y-4">
          <p className="text-sm font-medium">{result.total} hotels found</p>
          <div className="flex flex-col gap-4">
            {result.items.map((hotel) => (
              <HotelCard key={hotel._id} hotel={hotel} href={hotelHref(hotel._id)} />
            ))}
          </div>
          <PagedNav
            page={result.page}
            limit={result.limit}
            total={result.total}
            path={`/itineraries/${params.id}/hotels?dayId=${dayId}&guests=${guests}`}
          />
        </div>
      ) : (
        <EmptyState title="No hotels found" description="Try different dates or fewer guests." />
      )}
    </div>
  );
}