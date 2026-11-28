import Link from "next/link";
import { serverGet } from "@/lib/api.server";
import { FlightStatusBadge } from "@/features/flights/components/FlightStatusBadge";
import { formatLocalDate, formatLocalTime } from "@/features/flights/format";
import { loadMyAirline } from "@/features/flights/dashboard/load-my-airline";
import { PageLinks } from "@/features/flights/dashboard/PageLinks";
import { FormMessage } from "@/features/flights/dashboard/ui";
import type { AirlineFlight, FlightStatus, PageOf } from "@/features/flights/types";

// Dynamic SSR: private, live data.
export const dynamic = "force-dynamic";

const STATUSES: FlightStatus[] = ["Scheduled", "Cancelled", "Departed"];

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Airline dashboard: all flights of my airline with status (FLT-30), filter, 10 per page (GEN-05). */
export default async function AirlineFlightsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const rawStatus = Array.isArray(sp.status) ? sp.status[0] : sp.status;
  const status = STATUSES.includes(rawStatus as FlightStatus) ? (rawStatus as FlightStatus) : undefined;
  const page = Math.max(1, Number(Array.isArray(sp.page) ? sp.page[0] : sp.page) || 1);

  const mine = await loadMyAirline("/dashboard/airline/flights");
  if (!mine.ok) return <FormMessage errors={[mine.problem]} />;

  const result = await serverGet<PageOf<AirlineFlight>>(`/api/airlines/${mine.airline._id}/flights`, {
    params: { status, page },
  });

  const filterHref = (s?: FlightStatus) => `/dashboard/airline/flights${s ? `?status=${s}` : ""}`;
  const pageHref = (p: number) => `/dashboard/airline/flights?${new URLSearchParams({ ...(status ? { status } : {}), page: String(p) })}`;
  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm font-medium ${
      active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
    }`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" aria-label="Filter by status">
          <Link href={filterHref()} className={chip(!status)}>
            All
          </Link>
          {STATUSES.map((s) => (
            <Link key={s} href={filterHref(s)} className={chip(status === s)}>
              {s}
            </Link>
          ))}
        </div>
        <Link
          href="/dashboard/airline/flights/new"
          className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          + Create flight
        </Link>
      </div>

      {result.data.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <p className="font-medium">{status ? `No ${status.toLowerCase()} flights.` : "No flights yet."}</p>
          <p className="text-sm text-muted-foreground">Create a flight, then add its cabins so travellers can find it.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="p-3 font-medium">Flight</th>
                <th className="p-3 font-medium">Route</th>
                <th className="p-3 font-medium">Departure (local)</th>
                <th className="p-3 font-medium">Seats free</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.data.map((f) => {
                const total = f.cabins.reduce((n, c) => n + c.totalSeats, 0);
                const free = f.cabins.reduce((n, c) => n + c.availableSeats, 0);
                return (
                  <tr key={f._id}>
                    <td className="p-3 font-semibold">{f.flightNumber}</td>
                    <td className="p-3">
                      {f.origin.iataCode} → {f.destination.iataCode}
                    </td>
                    <td className="p-3">
                      {formatLocalDate(f.departure)}, {formatLocalTime(f.departure)}
                      <span className="block text-xs text-muted-foreground">{f.departure.timeZone}</span>
                    </td>
                    <td className="p-3">{f.cabins.length === 0 ? <span className="text-muted-foreground">No cabins</span> : `${free} / ${total}`}</td>
                    <td className="p-3">
                      <FlightStatusBadge status={f.status} />
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex justify-end gap-3">
                        <Link href={`/dashboard/airline/flights/${f._id}`} className="font-medium text-primary hover:underline">
                          Manage
                        </Link>
                        <Link href={`/dashboard/airline/flights/${f._id}/bookings`} className="font-medium text-primary hover:underline">
                          Bookings
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <PageLinks page={result.page} totalPages={result.totalPages} hrefFor={pageHref} />
    </div>
  );
}
