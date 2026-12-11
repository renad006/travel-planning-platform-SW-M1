import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api";
import { serverGet } from "@/lib/api.server";
import { FlightStatusBadge } from "@/features/flights/components/FlightStatusBadge";
import { formatDuration, formatLocalDateTime } from "@/features/flights/format";
import { CabinsManager } from "@/features/flights/dashboard/CabinsManager";
import { CancelFlightButton } from "@/features/flights/dashboard/CancelFlightButton";
import { FlightScheduleForm } from "@/features/flights/dashboard/FlightScheduleForm";
import { loadMyAirline } from "@/features/flights/dashboard/load-my-airline";
import { Card, FormMessage } from "@/features/flights/dashboard/ui";
import type { FlightDetails } from "@/features/flights/types";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Manage one flight: schedule (FLT-05), cabins (FLT-04, FLT-05), cancel (FLT-06). */
export default async function ManageFlightPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const sp = await searchParams;
  const mine = await loadMyAirline(`/dashboard/airline/flights/${id}`);
  if (!mine.ok) return <FormMessage errors={[mine.problem]} />;

  let flight: FlightDetails;
  try {
    flight = await serverGet<FlightDetails>(`/api/flights/${id}`);
  } catch (e) {
    if (e instanceof ApiError && (e.statusCode === 404 || e.statusCode === 400)) notFound();
    throw e;
  }
  // UX only: the backend refuses every change to another airline's flight anyway.
  if (flight.airline._id !== mine.airline._id) {
    return <FormMessage errors={["This flight belongs to another airline."]} />;
  }

  // FLT-05 / FLT-30: only Scheduled flights can be changed. The backend cron marks a flight
  // Departed once its departure time passes and rejects changes to it, so the status is enough
  // (no Date.now() during render: React's purity rule).
  const editable = flight.status === "Scheduled";

  return (
    <div className="flex flex-col gap-6">
      <Link href="/dashboard/airline/flights" className="text-sm font-medium text-primary hover:underline">
        ← Back to flights
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">
            Flight {flight.flightNumber}: {flight.origin.iataCode} → {flight.destination.iataCode}
          </h2>
          <p className="text-sm text-muted-foreground">
            {formatLocalDateTime(flight.departure)} → {formatLocalDateTime(flight.arrival)} · {formatDuration(flight.durationMinutes)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <FlightStatusBadge status={flight.status} />
          <Link href={`/dashboard/airline/flights/${flight._id}/bookings`} className="text-sm font-medium text-primary hover:underline">
            Bookings →
          </Link>
        </div>
      </div>

      {sp.created && editable && (
        <FormMessage success="Flight created. Now add at least one cabin so travellers can find and book it." />
      )}
      {!editable && (
        <FormMessage
          errors={[
            flight.status === "Cancelled"
              ? "This flight is cancelled and can no longer be changed."
              : "This flight has departed and can no longer be changed.",
          ]}
        />
      )}

      {editable && (
        <Card title="Schedule" description="Times are in each airport's local time.">
          <FlightScheduleForm mode="edit" flight={flight} />
        </Card>
      )}

      <Card title="Cabins" description="Economy, Premium Economy, Business and First: each can be added once.">
        <CabinsManager flight={flight} editable={editable} />
      </Card>

      {editable && (
        <Card title="Cancel this flight" description="All bookings are cancelled with a full refund and passengers are notified.">
          <CancelFlightButton flightId={flight._id} flightNumber={flight.flightNumber} />
        </Card>
      )}
    </div>
  );
}