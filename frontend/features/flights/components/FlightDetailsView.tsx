import Link from "next/link";
import { describeTiers, formatDuration, formatLocalDateTime, formatMoney } from "../format";
import type { FlightDetails } from "../types";
import { AirlineLogo } from "./AirlineLogo";
import { FlightStatusBadge } from "./FlightStatusBadge";

type Passengers = { adults: number; children: number; infants: number };

const linkButton =
  "inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90";

/** FLT-17: airline, number, airports, local times (GEN-06), duration, cabins, prices, baggage, cancellation policy. */
export function FlightDetailsView({ flight, passengers }: { flight: FlightDetails; passengers: Passengers }) {
  const seatsNeeded = passengers.adults + passengers.children; // infants take no seat (FLT-12)
  // Status only (no Date.now() during render): the backend cron marks departed flights
  // "Departed", and booking a flight that has left is rejected by the backend anyway.
  const bookable = flight.status === "Scheduled";
  const total = (price: number) =>
    Math.round((price * seatsNeeded + price * 0.1 * passengers.infants) * 100) / 100;

  const bookHref = (cabinClass: string) => {
    const q = new URLSearchParams({
      cabin: cabinClass,
      adults: String(passengers.adults),
      children: String(passengers.children),
      infants: String(passengers.infants),
    });
    return `/flights/book/${flight._id}?${q.toString()}`;
  };

  const passengerText = [
    `${passengers.adults} adult${passengers.adults === 1 ? "" : "s"}`,
    passengers.children ? `${passengers.children} child${passengers.children === 1 ? "" : "ren"}` : null,
    passengers.infants ? `${passengers.infants} infant${passengers.infants === 1 ? "" : "s"}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <AirlineLogo airline={flight.airline} size={48} />
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {flight.airline.name} · Flight {flight.flightNumber}
            </h1>
            <p className="text-muted-foreground">
              {flight.origin.name ?? flight.origin.iataCode} → {flight.destination.name ?? flight.destination.iataCode}
            </p>
          </div>
        </div>
        <FlightStatusBadge status={flight.status} />
      </header>

      {!bookable && (
        <p role="status" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm font-medium text-destructive">
          {flight.status === "Cancelled"
            ? "This flight was cancelled by the airline and can no longer be booked."
            : "This flight has already departed and can no longer be booked."}
        </p>
      )}

      <section className="grid gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground sm:grid-cols-3">
        <div>
          <p className="text-sm text-muted-foreground">Departure</p>
          <p className="text-lg font-semibold">{flight.origin.iataCode}</p>
          <p className="text-sm">{formatLocalDateTime(flight.departure)}</p>
        </div>
        <div className="sm:text-center">
          <p className="text-sm text-muted-foreground">Duration</p>
          <p className="text-lg font-semibold">{formatDuration(flight.durationMinutes)}</p>
          <p className="text-sm">non-stop</p>
        </div>
        <div className="sm:text-right">
          <p className="text-sm text-muted-foreground">Arrival</p>
          <p className="text-lg font-semibold">{flight.destination.iataCode}</p>
          <p className="text-sm">{formatLocalDateTime(flight.arrival)}</p>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Cabins and prices</h2>
        <p className="text-sm text-muted-foreground">
          Prices are per adult or child. Infants (under 2) pay 10% and do not take a seat. Totals for {passengerText}.
        </p>
        {flight.cabins.length === 0 ? (
          <p className="rounded-md border border-dashed border-border p-4 text-center text-muted-foreground">
            No cabins are available on this flight yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="p-3 font-medium">Cabin</th>
                  <th className="p-3 font-medium">Price</th>
                  <th className="p-3 font-medium">Total</th>
                  <th className="p-3 font-medium">Seats left</th>
                  <th className="p-3 font-medium">Free baggage</th>
                  <th className="p-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {flight.cabins.map((c) => {
                  const enoughSeats = c.availableSeats >= seatsNeeded;
                  return (
                    <tr key={c.cabinId}>
                      <td className="p-3 font-medium">{c.cabinClass}</td>
                      <td className="p-3">{formatMoney(c.price)}</td>
                      <td className="p-3">{formatMoney(total(c.price))}</td>
                      <td className="p-3">{c.availableSeats}</td>
                      <td className="p-3">
                        {c.freeBags} bag{c.freeBags === 1 ? "" : "s"}, max {c.maxWeightKg} kg each
                      </td>
                      <td className="p-3 text-right">
                        {bookable && enoughSeats ? (
                          <Link href={bookHref(c.cabinClass)} className={linkButton}>
                            Book
                          </Link>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {bookable ? "Not enough seats" : "Unavailable"}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-lg border border-border bg-card p-4 text-card-foreground">
          <h2 className="mb-2 text-lg font-semibold">Extra baggage</h2>
          {flight.baggagePolicy ? (
            <p className="text-sm">
              {formatMoney(flight.baggagePolicy.extraBagPrice)} per extra bag, up to {flight.baggagePolicy.maxExtraBags} extra bag
              {flight.baggagePolicy.maxExtraBags === 1 ? "" : "s"} per passenger. Each extra bag follows the cabin&apos;s max weight.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">This airline does not sell extra bags.</p>
          )}
        </section>
        <section className="rounded-lg border border-border bg-card p-4 text-card-foreground">
          <h2 className="mb-2 text-lg font-semibold">Cancellation policy</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {describeTiers(flight.cancellationPolicy).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}