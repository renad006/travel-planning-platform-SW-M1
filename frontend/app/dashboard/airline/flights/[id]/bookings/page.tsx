import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api";
import { serverGet } from "@/lib/api.server";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { flightsApi } from "@/features/flights/api";
import { FormMessage } from "@/features/flights/dashboard/ui";
import { LinkPagination } from "@/features/flights/dashboard/LinkPagination";
import type { FlightBookingsResponse } from "@/features/flights/types";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** FLT-29: bookings of one flight (own airline), seats remaining per cabin, passenger list CSV. */
export default async function FlightBookingsPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(Array.isArray(sp.page) ? sp.page[0] : sp.page) || 1);

  let res: FlightBookingsResponse;
  try {
    res = await serverGet<FlightBookingsResponse>(`/api/flights/${id}/bookings`, { params: { page } });
  } catch (e) {
    if (e instanceof ApiError && (e.statusCode === 404 || e.statusCode === 400)) notFound();
    if (e instanceof ApiError && e.statusCode === 403) {
      return <FormMessage errors={["You can only see bookings of your own airline's flights."]} />;
    }
    throw e;
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href={`/dashboard/airline/flights/${id}`} className="text-sm font-medium text-primary hover:underline">
        ← Back to flight {res.flightNumber}
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Bookings of flight {res.flightNumber}</h2>
        {/* same origin through the Next.js rewrite, so the login cookie is sent and the file downloads */}
        <a
          href={flightsApi.passengersExportUrl(id)}
          download
          className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Download passenger list (CSV)
        </a>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {res.seatsRemaining.length === 0 ? (
          <p className="text-sm text-muted-foreground">This flight has no cabins.</p>
        ) : (
          res.seatsRemaining.map((s) => (
            <div key={s.cabinClass} className="rounded-lg border border-border bg-card p-3">
              <p className="text-sm text-muted-foreground">{s.cabinClass}</p>
              <p className="text-lg font-semibold">
                {s.availableSeats} <span className="text-sm font-normal text-muted-foreground">of {s.totalSeats} seats left</span>
              </p>
            </div>
          ))
        )}
      </section>

      {res.bookings.data.length === 0 ? (
        <EmptyState title="No bookings yet" description="Confirmed and cancelled bookings of this flight will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="p-3 font-medium">Reference</th>
                <th className="p-3 font-medium">Passengers</th>
                <th className="p-3 font-medium">Cabin</th>
                <th className="p-3 font-medium">Seats</th>
                <th className="p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {res.bookings.data.map((b, i) => (
                <tr key={`${b.bookingReference}-${i}`}>
                  <td className="p-3 font-mono font-medium">{b.bookingReference}</td>
                  <td className="p-3">{b.passengerNames.join(", ")}</td>
                  <td className="p-3">{b.cabinClass}</td>
                  <td className="p-3">{b.seats}</td>
                  <td className="p-3">
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <LinkPagination
        page={res.bookings.page}
        limit={res.bookings.limit}
        total={res.bookings.total}
        basePath={`/dashboard/airline/flights/${id}/bookings`}
      />
    </div>
  );
}
