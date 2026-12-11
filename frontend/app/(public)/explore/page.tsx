import Link from "next/link";
import { serverGet } from "@/lib/api.server";
import { EmptyState } from "@/components/ui/empty-state";
import { ItineraryCard } from "@/features/itineraries/components/ItineraryCard";
import { PublicItinerary, PaginatedResponse } from "@/features/itineraries/api";
import { Search } from "lucide-react";
import { ExploreDoodles } from "@/features/itineraries/components/ExploreDoodles"; 

type SearchParams = {
  keyword?: string;
  minDays?: string;
  maxDays?: string;
  page?: string;
};

const LIMIT = 10;
const FILTER_KEYS = ["keyword", "minDays", "maxDays"] as const;

// Empty form fields arrive as "" and must not be sent to the backend.
const clean = (value?: string) => value?.trim() || undefined;

function pageHref(sp: SearchParams, page: number) {
  const qs = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = clean(sp[key]);
    if (value) qs.set(key, value);
  }
  qs.set("page", String(page));
  return `/explore?${qs.toString()}`;
}

export default async function PublicItinerariesPage(props: {
  searchParams: Promise<SearchParams>;
}) {
  const searchParams = await props.searchParams;
  const page = Number(searchParams.page) || 1;

  let data: PaginatedResponse<PublicItinerary> = { items: [], page: 1, limit: LIMIT, total: 0 };
  try {
    const res = await serverGet<PaginatedResponse<PublicItinerary>>("/api/shared-itineraries", {
      params: {
        q: clean(searchParams.keyword), // ITN-21: the backend field is "q" and matches title, country or city
        minDays: clean(searchParams.minDays),
        maxDays: clean(searchParams.maxDays),
        page,
        limit: LIMIT,
      },
      auth: false, // Public page!
    });
    data = Array.isArray(res) ? { items: res, page: 1, limit: LIMIT, total: res.length } : res;
  } catch (error) {
    console.error("Failed to fetch public itineraries:", error);
  }

  const totalPages = Math.max(1, Math.ceil(data.total / LIMIT));
  const inputClass =
    "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

     return (
    <div className="relative isolate min-h-screen">
      <ExploreDoodles />

      {/* This container holds ALL the content and sits above the background */}
      <div className="relative z-10 container mx-auto py-10 px-4 max-w-5xl">
        
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-brand-navy">Explore Public Itineraries</h1>
          <p className="text-brand-steel mt-2">Get inspired by trips planned by other travelers.</p>
        </div>

      {/* Search Form (ITN-21: keyword matches title, country or city; duration min/max) */}
      <form
        method="GET"
        action="/explore"
        className="bg-card p-6 rounded-xl border border-border shadow-sm mb-8 flex flex-col sm:flex-row gap-4 items-end"
      >
        <div className="flex-1 w-full">
          <label htmlFor="keyword" className="text-xs font-semibold mb-1 block">Keyword</label>
          <input id="keyword" name="keyword" defaultValue={searchParams.keyword} placeholder="Title, country, or city..." className={inputClass} />
        </div>
        <div className="w-full sm:w-24">
          <label htmlFor="minDays" className="text-xs font-semibold mb-1 block">Min Days</label>
          <input id="minDays" type="number" name="minDays" defaultValue={searchParams.minDays} min="1" className={inputClass} />
        </div>
        <div className="w-full sm:w-24">
          <label htmlFor="maxDays" className="text-xs font-semibold mb-1 block">Max Days</label>
          <input id="maxDays" type="number" name="maxDays" defaultValue={searchParams.maxDays} min="1" className={inputClass} />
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
              <ItineraryCard itinerary={itinerary} variant="public" />
              <Link href={`/explore/${itinerary.id}`} aria-label={`Open ${itinerary.title}`} className="absolute inset-0 z-10" />
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-6 text-sm">
          {page > 1 && (
            <Link href={pageHref(searchParams, page - 1)} className="text-brand-maroon font-semibold hover:underline">
              &larr; Previous
            </Link>
          )}
          <span className="text-muted-foreground">Page {page} of {totalPages}</span>
          {page < totalPages && (
            <Link href={pageHref(searchParams, page + 1)} className="text-brand-maroon font-semibold hover:underline">
              Next &rarr;
            </Link>
          )}
       </nav>
        )}

      </div> 
    </div>
  );}