import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { DashboardShell } from "@/features/hotels/dashboard/DashboardShell";
import { loadMyHotel } from "@/features/hotels/dashboard/load-my-hotel";
import { PagedNav } from "@/features/hotels/dashboard/PagedNav";
import { RoomForm } from "@/features/hotels/dashboard/RoomForm";
import { formatPrice } from "@/features/hotels/format";
import { getMine } from "@/features/hotels/reservations";
import { badge, chip, outlineButton, sectionHeading, surface } from "@/features/hotels/styles";
import type { Room } from "@/features/hotels/types";
import type { Paginated } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Rooms | Hotel dashboard", robots: { index: false } };

const PATH = "/dashboard/hotel/rooms";

// Dynamic SSR: the moderator's rooms (HTL-03, HTL-05).
export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const mine = await loadMyHotel(PATH);
  if ("problem" in mine) return <ErrorState message={mine.problem} />;
  const rooms = await getMine<Paginated<Room>>(`/api/hotels/${mine.hotel._id}/rooms?page=${page}`, PATH);

  return (
    <DashboardShell hotel={mine.hotel} title="Rooms" description="Add rooms and manage their prices and dates.">
      {/* a compact button that opens the form; open by default only while there is nothing to list */}
      <details open={rooms.total === 0} className="group">
        <summary className="ml-auto flex h-10 w-fit cursor-pointer list-none items-center gap-2 rounded-full bg-brand-maroon px-5 text-sm font-semibold text-card outline-none transition hover:bg-brand-maroon/90 focus-visible:ring-3 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <Plus aria-hidden strokeWidth={3} className="size-4 transition group-open:rotate-45 motion-reduce:transition-none" />
          <span className="group-open:hidden">Add room</span>
          <span className="hidden group-open:inline">Close</span>
        </summary>
        <div className={`mt-4 flex flex-col gap-4 p-6 ${surface}`}>
          <h2 className={sectionHeading}>New room</h2>
          <RoomForm hotelId={mine.hotel._id} />
        </div>
      </details>
      <section aria-label="Your rooms" className="flex flex-col gap-4">
        {rooms.items.length === 0 ? (
          <EmptyState title={rooms.total === 0 ? "No rooms yet" : "Nothing on this page"} />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {rooms.items.map((room) => (
              <li key={room._id} className={`flex flex-col gap-4 p-6 ${surface}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-brand-navy/80">{room.type}</p>
                    <p className="text-2xl font-semibold tracking-tight">Room {room.name}</p>
                  </div>
                  <StatusBadge status={room.isActive ? "Active" : "Deactivated"} className={badge} />
                </div>
                <p className="flex flex-wrap gap-2">
                  <span className={chip}>
                    {room.beds} {room.beds === 1 ? "bed" : "beds"}
                  </span>
                  <span className={chip}>
                    Up to {room.maxOccupancy} {room.maxOccupancy === 1 ? "guest" : "guests"}
                  </span>
                </p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <p>
                    <span className="text-2xl font-semibold text-brand-maroon tabular-nums">{formatPrice(room.pricePerNight)}</span>
                    <span className="text-sm text-brand-navy/80"> / night</span>
                  </p>
                  <Link href={`${PATH}/${room._id}`} className={cn(buttonVariants({ size: "lg" }), "h-10 px-5", outlineButton)}>
                    Manage
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
        <PagedNav page={rooms.page} limit={rooms.limit} total={rooms.total} path={PATH} />
      </section>
    </DashboardShell>
  );
}
