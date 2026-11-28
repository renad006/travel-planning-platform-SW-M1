import Link from "next/link";
import type { ReactNode } from "react";
import { formatDuration, formatLocalDate, formatLocalTime, formatMoney } from "../format";
import type { SearchCabin, SearchFlight } from "../types";
import { AirlineLogo } from "./AirlineLogo";

type Props = {
  flight: SearchFlight;
  /** "?adults=2&children=0&infants=0", passed to the details page. */
  passengerQuery: string;
  /** Action for one cabin row (Book link or Select button), built by FlightResults. */
  renderAction: (cabin: SearchCabin) => ReactNode;
  /** Highlights the chosen cabin in a round trip. */
  selectedCabinId?: string;
};

/** One search result: airline, local times (GEN-06), duration, cabins with prices (FLT-11, FLT-12). */
export function FlightCard({ flight, passengerQuery, renderAction, selectedCabinId }: Props) {
  return (
    <article className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <AirlineLogo airline={flight.airline} />
          <div>
            <p className="font-semibold">{flight.airline.name}</p>
            <p className="text-sm text-muted-foreground">Flight {flight.flightNumber}</p>
          </div>
        </div>
        <Link href={`/flights/${flight._id}?${passengerQuery}`} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Flight details
        </Link>
      </header>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
        <div>
          <p className="text-xl font-semibold">{formatLocalTime(flight.departure)}</p>
          <p className="text-sm font-medium">{flight.origin.iataCode}</p>
          <p className="text-xs text-muted-foreground">{formatLocalDate(flight.departure)}</p>
          <p className="text-xs text-muted-foreground">{flight.departure.timeZone}</p>
        </div>
        <p className="text-sm text-muted-foreground">
          {formatDuration(flight.durationMinutes)}
          <br />
          non-stop
        </p>
        <div>
          <p className="text-xl font-semibold">{formatLocalTime(flight.arrival)}</p>
          <p className="text-sm font-medium">{flight.destination.iataCode}</p>
          <p className="text-xs text-muted-foreground">{formatLocalDate(flight.arrival)}</p>
          <p className="text-xs text-muted-foreground">{flight.arrival.timeZone}</p>
        </div>
      </div>

      <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
        {flight.cabins.map((c) => (
          <li
            key={c.cabinId}
            className={`flex flex-wrap items-center justify-between gap-2 p-3 ${selectedCabinId === c.cabinId ? "bg-muted" : ""}`}
          >
            <div>
              <p className="font-medium">{c.cabinClass}</p>
              <p className="text-xs text-muted-foreground">
                {c.freeBags} free bag{c.freeBags === 1 ? "" : "s"} · max {c.maxWeightKg} kg each · {c.availableSeats} seat
                {c.availableSeats === 1 ? "" : "s"} left
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-semibold">{formatMoney(c.price)}</p>
                <p className="text-xs text-muted-foreground">per adult/child · total {formatMoney(c.totalPrice)}</p>
              </div>
              {renderAction(c)}
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}
