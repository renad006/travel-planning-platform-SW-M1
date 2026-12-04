import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { SeatSelector } from "@/features/flight-bookings/components/SeatSelector";
import { routeLabel } from "@/features/flight-bookings/format";
import { getMyFlightBooking } from "@/features/flight-bookings/server";
import { primaryButton } from "@/features/flight-bookings/styles";
import type { SegmentDirection } from "@/features/flight-bookings/types";

// Dynamic SSR: other travellers take seats all the time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Choose seats | Travel Platform", robots: { index: false } };

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** FLT-28 (bonus): choose a seat for each passenger of a Confirmed booking. */
export default async function SeatsPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const sp = await searchParams;
  const booking = await getMyFlightBooking(id);
  const detailHref = `/bookings/flights/${booking.id}`;

  const wanted = Array.isArray(sp.segment) ? sp.segment[0] : sp.segment;
  const segment: SegmentDirection =
    wanted === "return" && booking.segments.some((s) => s.direction === "return") ? "return" : "outbound";

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6">
      <Link href={detailHref} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        ← Back to booking
      </Link>
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Choose seats</h1>
        <p className="mt-1 text-muted-foreground">
          {routeLabel(booking.segments)}
          {booking.reference ? ` · Ref ${booking.reference}` : ""}
        </p>
      </header>

      {booking.status === "confirmed" ? (
        <SeatSelector booking={booking} initialSegment={segment} />
      ) : (
        <EmptyState
          title="Seats are not available"
          description="Seats can only be chosen for a confirmed booking."
          action={
            <Link href={detailHref} className={primaryButton}>
              Back to booking
            </Link>
          }
        />
      )}
    </main>
  );
}
