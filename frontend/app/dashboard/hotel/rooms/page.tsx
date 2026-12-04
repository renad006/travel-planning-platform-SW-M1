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
import { outlineButton, sectionHeading, surface } from "@/features/hotels/styles";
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
    <DashboardShell hotelName={mine.hotel.name}>
      <section className={`flex flex-col gap-4 p-6 ${surface}`}>
        <h2 className={sectionHeading}>Add a room</h2>
        <RoomForm hotelId={mine.hotel._id} />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className={sectionHeading}>Your rooms</h2>
        {rooms.items.length === 0 ? (
          <EmptyState title={rooms.total === 0 ? "No rooms yet" : "Nothing on this page"} />
        ) : (
          <ul className="flex flex-col gap-3">
            {rooms.items.map((room) => (
              <li key={room._id} className={`flex flex-wrap items-center justify-between gap-3 p-5 ${surface}`}>
                <div>
                  <p className="font-semibold">
                    {room.type} · Room {room.name}
                  </p>
                  <p className="text-sm text-brand-navy/70">
                    {room.beds} {room.beds === 1 ? "bed" : "beds"} · up to {room.maxOccupancy}{" "}
                    {room.maxOccupancy === 1 ? "guest" : "guests"} · {formatPrice(room.pricePerNight)} per night
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={room.isActive ? "Active" : "Deactivated"} />
                  <Link
                    href={`${PATH}/${room._id}`}
                    className={cn(buttonVariants({ size: "lg" }), "h-10 px-5", outlineButton)}
                  >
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
