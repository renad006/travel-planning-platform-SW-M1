import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { AvailabilityEditor } from "@/features/hotels/dashboard/AvailabilityEditor";
import { DashboardShell } from "@/features/hotels/dashboard/DashboardShell";
import { loadMyHotel } from "@/features/hotels/dashboard/load-my-hotel";
import { PagedNav } from "@/features/hotels/dashboard/PagedNav";
import { RoomActions } from "@/features/hotels/dashboard/RoomActions";
import { RoomForm } from "@/features/hotels/dashboard/RoomForm";
import { getMine } from "@/features/hotels/reservations";
import { sectionHeading, surface } from "@/features/hotels/styles";
import type { AvailabilityRange, Room } from "@/features/hotels/types";
import type { Paginated } from "@/lib/types";

export const metadata: Metadata = { title: "Manage room | Hotel dashboard", robots: { index: false } };

const section = `flex flex-col gap-4 p-6 ${surface}`;

// Dynamic SSR: one room's settings and dates (HTL-04, HTL-05, HTL-06).
export default async function RoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ roomId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { roomId } = await params;
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const path = `/dashboard/hotel/rooms/${encodeURIComponent(roomId)}`;
  const mine = await loadMyHotel(path);
  if ("problem" in mine) return <ErrorState message={mine.problem} />;
  const api = `/api/hotels/${mine.hotel._id}/rooms`;

  // shortcut: the API has no single-room route, so this looks through the first 100 rooms
  const rooms = await getMine<Paginated<Room>>(`${api}?limit=100`, path);
  const room = rooms.items.find((r) => r._id === roomId);
  if (!room) notFound();
  const ranges = await getMine<Paginated<AvailabilityRange>>(`${api}/${room._id}/availability?page=${page}`, path);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <DashboardShell hotelName={mine.hotel.name}>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">
          {room.type} · Room {room.name}
        </h2>
        <StatusBadge status={room.isActive ? "Active" : "Deactivated"} />
      </div>
      <section className={section}>
        <h3 className={sectionHeading}>Details</h3>
        <RoomForm key={room._id} hotelId={mine.hotel._id} room={room} />
      </section>
      <section className={section}>
        <h3 className={sectionHeading}>Bookable dates</h3>
        <AvailabilityEditor hotelId={mine.hotel._id} roomId={room._id} ranges={ranges.items} today={today} />
        <PagedNav page={ranges.page} limit={ranges.limit} total={ranges.total} path={path} />
      </section>
      <section className={section}>
        <h3 className={sectionHeading}>Block, deactivate or delete</h3>
        <RoomActions hotelId={mine.hotel._id} room={room} today={today} />
      </section>
    </DashboardShell>
  );
}
