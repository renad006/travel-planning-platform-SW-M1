import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { ChangeFlight } from "@/features/flight-bookings/components/ChangeFlight";
import { routeLabel } from "@/features/flight-bookings/format";
import { getMyFlightBooking } from "@/features/flight-bookings/server";
import { primaryButton } from "@/features/flight-bookings/styles";
import type { SegmentDirection } from "@/features/flight-bookings/types";

// Dynamic SSR: seats, prices and the booking status change all the time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Change flight | Travel Platform", robots: { index: false } };

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** FLT-27 (bonus): change one flight of a Confirmed booking. */
export default async function ChangeFlightPage({ params, searchParams }: PageProps) {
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
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Change flight</h1>
        <p className="mt-1 text-muted-foreground">
          {routeLabel(booking.segments)}
          {booking.reference ? ` · Ref ${booking.reference}` : ""}
        </p>
      </header>

      {booking.status === "confirmed" ? (
        <ChangeFlight booking={booking} initialSegment={booking.pendingChange?.direction ?? segment} />
      ) : (
        <EmptyState
          title="This booking cannot be changed"
          description="Only confirmed bookings can move to another flight."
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
