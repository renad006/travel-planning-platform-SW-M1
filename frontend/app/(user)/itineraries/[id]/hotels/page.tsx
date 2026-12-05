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

  const day = itinerary.days.find((d) => d._id === dayId);
  if (!day) return notFound();

  let result: Paginated<HotelSearchItem> | null = null;
  let errorMsg = "";

  try {
    // Using YOUR integration endpoint from the backend!
    result = await serverGet<Paginated<HotelSearchItem>>(`/api/itineraries/${params.id}/hotels?dayId=${dayId}&guests=${guests}&rooms=1`);
  } catch (error) {
    if (error instanceof ApiError) {
      errorMsg = error.messages.join(", ");
    } else {
      errorMsg = "Failed to load hotels";
    }
  }

  return (
    <div className="container mx-auto py-10 px-4 max-w-4xl">
      <div className="mb-8">
        <Link href={`/itineraries/${itinerary.id}/edit`} className="text-sm text-muted-foreground hover:underline">
          &larr; Back to Itinerary Editor
        </Link>
        <h1 className="text-3xl font-bold text-foreground mt-2">
          Hotels in {day.city}
        </h1>
        <p className="text-muted-foreground mt-1">
          Searching for {guests} {guests === 1 ? 'guest' : 'guests'}
        </p>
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
               <HotelCard key={hotel._id} hotel={hotel} href={`/hotels/${hotel._id}`} />
             ))}
           </div>
           <PagedNav page={result.page} limit={result.limit} total={result.total} path={`/itineraries/${params.id}/hotels?dayId=${dayId}&guests=${guests}`} />
        </div>
      ) : (
        <EmptyState title="No hotels found" description="Try different dates or fewer guests." />
      )}
    </div>
  );
}