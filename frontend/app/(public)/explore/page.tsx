import Link from "next/link";
import { serverGet } from "@/lib/api.server";
import { EmptyState } from "@/components/ui/empty-state";
import { ItineraryCard } from "@/features/itineraries/components/ItineraryCard";
import { PublicItinerary, PaginatedResponse } from "@/features/itineraries/api";
import { Search } from "lucide-react";

export default async function PublicItinerariesPage(props: {
  searchParams: Promise<{ keyword?: string; minDays?: string; maxDays?: string; page?: string }>;
}) {
  const searchParams = await props.searchParams;
  const page = Number(searchParams.page) || 1;

  let data: PaginatedResponse<PublicItinerary> = { items: [], page: 1, limit: 10, total: 0 };
  try {
    const res = await serverGet<PaginatedResponse<PublicItinerary>>("/api/shared-itineraries", {
      params: {
        keyword: searchParams.keyword,
        minDays: searchParams.minDays,
        maxDays: searchParams.maxDays,
        page,
        limit: 10,
      },
      auth: false, // Public page!
    });
    data = Array.isArray(res) ? { items: res, page: 1, limit: 10, total: res.length } : res;
  } catch (error) {
    console.error("Failed to fetch public itineraries:", error);
  }

  const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="container mx-auto py-10 px-4 max-w-5xl">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-foreground">Explore Public Itineraries</h1>
        <p className="text-muted-foreground mt-2">Get inspired by trips planned by other travelers.</p>
      </div>

      {/* Search Form */}
      <form method="GET" className="bg-card p-6 rounded-xl border border-border shadow-sm mb-8 flex flex-col sm:flex-row gap-4 items-end">
        <div className="flex-1">
          <label className="text-xs font-semibold mb-1 block">Keyword</label>
          <input name="keyword" defaultValue={searchParams.keyword} placeholder="Title, country, or city..." className={inputClass} />
        </div>
        <div className="w-24">
          <label className="text-xs font-semibold mb-1 block">Min Days</label>
          <input type="number" name="minDays" defaultValue={searchParams.minDays} min="1" className={inputClass} />
        </div>
        <div className="w-24">
          <label className="text-xs font-semibold mb-1 block">Max Days</label>
          <input type="number" name="maxDays" defaultValue={searchParams.maxDays} min="1" className={inputClass} />
        </div>
        <button type="submit" className="rounded-full bg-brand-maroon px-6 py-2 text-sm font-semibold text-white flex items-center gap-2">
          <Search className="h-4 w-4" /> Search
        </button>
      </form>

      {/* Results */}
      {data.items.length === 0 ? (
        <div className="py-12">
          <EmptyState title="No itineraries found" description="Try adjusting your search filters." />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((itinerary) => (
            <div key={itinerary.id} className="relative group">
               <ItineraryCard itinerary={itinerary} />
               <Link href={`/explore/${itinerary.id}`} className="absolute inset-0 z-10" />
            </div>
          ))}
        </div>
      )}

      {data.total > 10 && (
        <div className="mt-8 flex justify-center">
          <Link href={`/explore?page=${data.page + 1}`} className="text-brand-maroon font-semibold hover:underline">
            Next Page &rarr;
          </Link>
        </div>
      )}
    </div>
  );
}