import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { BackLink } from "@/features/hotels/components/BackLink";
import { AvailabilityEditor } from "@/features/hotels/dashboard/AvailabilityEditor";
import { DashboardShell } from "@/features/hotels/dashboard/DashboardShell";
import { loadMyHotel } from "@/features/hotels/dashboard/load-my-hotel";
import { Panel } from "@/features/hotels/dashboard/Panel";
import { PagedNav } from "@/features/hotels/dashboard/PagedNav";
import { RoomActions } from "@/features/hotels/dashboard/RoomActions";
import { RoomForm } from "@/features/hotels/dashboard/RoomForm";
import { getMine } from "@/features/hotels/reservations";
import type { AvailabilityRange, Room } from "@/features/hotels/types";
import { badge } from "@/features/hotels/styles";
import type { Paginated } from "@/lib/types";

export const metadata: Metadata = { title: "Manage room | Hotel dashboard", robots: { index: false } };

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
    <DashboardShell
      hotel={mine.hotel}
      title={`Room ${room.name}`}
      description={`${room.type} room: settings and dates.`}
      back={<BackLink href="/dashboard/hotel/rooms">All rooms</BackLink>}
      badge={<StatusBadge status={room.isActive ? "Active" : "Deactivated"} className={badge} />}
    >
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-6">
          <Panel title="Details">
            <RoomForm key={room._id} hotelId={mine.hotel._id} room={room} />
          </Panel>
          <Panel title="Bookable dates" hint="Guests can only book nights inside these ranges.">
            <AvailabilityEditor hotelId={mine.hotel._id} roomId={room._id} ranges={ranges.items} today={today} />
            <PagedNav page={ranges.page} limit={ranges.limit} total={ranges.total} path={path} />
          </Panel>
        </div>
        <Panel title={room.isActive ? "Block, deactivate or delete" : "Delete"}>
          <RoomActions hotelId={mine.hotel._id} room={room} today={today} />
        </Panel>
      </div>
    </DashboardShell>
  );
}
