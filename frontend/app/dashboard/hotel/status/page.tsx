import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { Input } from "@/features/hotels/components/HotelSearchForm";
import { DashboardShell } from "@/features/hotels/dashboard/DashboardShell";
import { loadMyHotel } from "@/features/hotels/dashboard/load-my-hotel";
import { formatDate } from "@/features/hotels/format";
import { redButton, sectionHeading, surface } from "@/features/hotels/styles";
import type { RoomStatus } from "@/features/hotels/types";
import { ApiError } from "@/lib/api";
import { serverGet } from "@/lib/api.server";

export const metadata: Metadata = { title: "Room status | Hotel dashboard", robots: { index: false } };

const PATH = "/dashboard/hotel/status";
const BADGE = { Available: "bg-brand-steel text-card", Booked: "bg-brand-navy text-card", Blocked: "bg-brand-maroon text-card" };

const dayFromNow = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

// Dynamic SSR: every room as Available, Booked or Blocked for the chosen dates (HTL-08).
export default async function RoomStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const raw = await searchParams;
  const from = typeof raw.from === "string" ? raw.from : dayFromNow(0);
  const to = typeof raw.to === "string" ? raw.to : dayFromNow(1);
  const mine = await loadMyHotel(PATH);
  if ("problem" in mine) return <ErrorState message={mine.problem} />;

  let rooms: RoomStatus[] = [];
  let errors: string[] = [];
  try {
    rooms = await serverGet<RoomStatus[]>(`/api/hotels/${mine.hotel._id}/availability`, { params: { from, to } });
    rooms.sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    errors = error.messages;
  }

  return (
    <DashboardShell hotelName={mine.hotel.name}>
      <form key={`${from}-${to}`} action={PATH} className={`grid grid-cols-2 items-end gap-3 p-5 sm:grid-cols-[1fr_1fr_auto] ${surface}`}>
        <Input text="From" type="date" name="from" required defaultValue={from} />
        <Input text="Until" type="date" name="to" required defaultValue={to} />
        <Button type="submit" size="lg" className={`col-span-2 h-11 px-7 sm:col-span-1 ${redButton}`}>
          Show status
        </Button>
      </form>
      {errors.length > 0 ? (
        <ul role="alert" className="rounded-xl border border-destructive bg-card p-4 text-sm text-destructive">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      ) : (
        <section className="flex flex-col gap-4">
          <h2 className={sectionHeading}>
            {formatDate(from)} to {formatDate(to)}
          </h2>
          {rooms.length === 0 ? (
            <EmptyState title="No rooms yet" description="Add a room on the Rooms tab." />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => (
                <li key={room.roomId} className={`flex flex-col items-start gap-2 p-5 ${surface}`}>
                  <p className="font-semibold">Room {room.name}</p>
                  <StatusBadge status={room.status} className={BADGE[room.status]} />
                  {room.status === "Booked" && (
                    <p className="text-sm text-brand-navy/70">Reference {room.reference ?? "not issued yet"}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="text-sm text-brand-navy/70">
            Blocked also covers deactivated rooms and dates outside a room&apos;s bookable ranges.
          </p>
        </section>
      )}
    </DashboardShell>
  );
}
