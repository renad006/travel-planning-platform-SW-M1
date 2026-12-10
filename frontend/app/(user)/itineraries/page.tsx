import Link from "next/link";
import { serverGet } from "@/lib/api.server";
import { EmptyState } from "@/components/ui/empty-state";
import { ItineraryCard } from "@/features/itineraries/components/ItineraryCard";
import { ItineraryDoodles } from "@/features/itineraries/components/ItineraryDoodles";
import { Itinerary, PaginatedResponse } from "@/features/itineraries/api";

const PAGE_SIZE = 10;

export default async function MyItinerariesPage(props: {
  searchParams: Promise<{ page?: string }>;
}) {
  const searchParams = await props.searchParams;
  const page = Math.max(1, Number(searchParams.page) || 1);

  let data: PaginatedResponse<Itinerary> = { items: [], page, limit: PAGE_SIZE, total: 0 };
  try {
    const res = await serverGet<PaginatedResponse<Itinerary>>(
      `/api/itineraries?page=${page}&limit=${PAGE_SIZE}`
    );
    if (Array.isArray(res)) {
      // The backend returned the full list, so page it here
      const start = (page - 1) * PAGE_SIZE;
      data = {
        items: res.slice(start, start + PAGE_SIZE),
        page,
        limit: PAGE_SIZE,
        total: res.length,
      };
    } else {
      data = res;
    }
  } catch (error) {
    console.error("Failed to fetch itineraries:", error);
  }

  const buttonStyles =
    "inline-flex items-center justify-center rounded-full bg-brand-maroon px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90";
  const pagerStyles =
    "inline-flex items-center justify-center rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted";
  const pagerOff =
    "inline-flex items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-semibold text-muted-foreground opacity-50";

  const totalPages = Math.max(1, Math.ceil(data.total / (data.limit || PAGE_SIZE)));
  const current = Math.min(Math.max(data.page || 1, 1), totalPages);

  return (
    <div className="relative isolate min-h-screen">
      <ItineraryDoodles />

      <div className="relative z-10 container mx-auto py-10 px-4 max-w-5xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Itineraries</h1>
            <p className="text-muted-foreground mt-1">
              Plan, organize, and budget your next adventure.
            </p>
          </div>
          <Link href="/itineraries/new" className={buttonStyles}>
            + Create Itinerary
          </Link>
        </div>

        {data.total === 0 ? (
          <div className="py-12">
            <EmptyState
              title="No itineraries yet"
              description="You haven't planned any trips. Start by creating a new itinerary!"
              action={
                <Link href="/itineraries/new" className={buttonStyles}>
                  Create your first itinerary
                </Link>
              }
            />
          </div>
        ) : data.items.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">There are no itineraries on this page.</p>
            <Link href="/itineraries" className={`${pagerStyles} mt-4`}>
              Back to page 1
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((itinerary) => (
              <ItineraryCard key={itinerary.id} itinerary={itinerary} showDelete={true} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-4">
            {current > 1 ? (
              <Link href={`/itineraries?page=${current - 1}`} className={pagerStyles}>
                &larr; Previous
              </Link>
            ) : (
              <span className={pagerOff}>&larr; Previous</span>
            )}
            <span className="text-sm text-muted-foreground">
              Page {current} of {totalPages}
            </span>
            {current < totalPages ? (
              <Link href={`/itineraries?page=${current + 1}`} className={pagerStyles}>
                Next &rarr;
              </Link>
            ) : (
              <span className={pagerOff}>Next &rarr;</span>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}