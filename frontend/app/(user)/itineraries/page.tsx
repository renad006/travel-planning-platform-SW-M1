import Link from "next/link";
import { serverGet } from "@/lib/api.server";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { ItineraryCard } from "@/features/itineraries/components/ItineraryCard";
import { ItineraryDoodles } from "@/features/itineraries/components/ItineraryDoodles";
import { Itinerary, PaginatedResponse } from "@/features/itineraries/api";

export default async function MyItinerariesPage(props: {
  searchParams: Promise<{ page?: string }>;
}) {
  const searchParams = await props.searchParams;
  const page = Number(searchParams.page) || 1;

  let data: PaginatedResponse<Itinerary> = { items: [], page: 1, limit: 10, total: 0 };
  try {
    const res = await serverGet<PaginatedResponse<Itinerary>>(
      `/api/itineraries?page=${page}&limit=10`
    );
    if (Array.isArray(res)) {
      data = { items: res, page: 1, limit: 10, total: res.length };
    } else {
      data = res;
    }
  } catch (error) {
    console.error("Failed to fetch itineraries:", error);
  }

  const buttonStyles =
    "inline-flex items-center justify-center rounded-full bg-brand-maroon px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90";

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

        {data.items.length === 0 ? (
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
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((itinerary) => (
              <ItineraryCard key={itinerary.id} itinerary={itinerary} showDelete={true} />
            ))}
          </div>
        )}

        {data.total > 10 && (
          <div className="mt-8 flex justify-center">
            <Pagination
              page={data.page}
              limit={data.limit}
              total={data.total}
              hrefFor={(p) => `/itineraries?page=${p}`}
            />
          </div>
        )}
      </div>
    </div>
  );
}