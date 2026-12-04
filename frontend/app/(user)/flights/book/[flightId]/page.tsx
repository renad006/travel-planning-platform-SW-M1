import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { ApiError } from "@/lib/api";
import { serverGet } from "@/lib/api.server";
import { formatInZone } from "@/lib/format";
import { CABIN_CLASSES, type CabinClass, type FlightDetails } from "@/features/flights/types";
import { BookingWizard, type BookingLeg } from "@/features/flight-bookings/components/BookingWizard";
import { formatDuration } from "@/features/flight-bookings/format";
import { card, primaryButton } from "@/features/flight-bookings/styles";

// Dynamic SSR: seats and status change all the time; the wizard itself is a client component.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Book your flight | Travel Platform", robots: { index: false } };

type SP = Record<string, string | string[] | undefined>;
type PageProps = { params: Promise<{ flightId: string }>; searchParams: Promise<SP> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function count(v: string | string[] | undefined, fallback: number, min: number): number {
  const n = Number(one(v));
  return Number.isInteger(n) && n >= min && n <= 9 ? n : fallback;
}

function cabinOf(v: string | string[] | undefined): CabinClass | null {
  const c = one(v);
  return CABIN_CLASSES.includes(c as CabinClass) ? (c as CabinClass) : null;
}

async function getFlight(id: string): Promise<FlightDetails | null> {
  try {
    return await serverGet<FlightDetails>(`/api/flights/${id}`);
  } catch (e) {
    if (e instanceof ApiError && (e.statusCode === 404 || e.statusCode === 400)) return null;
    throw e;
  }
}

function Problem({ title, description }: { title: string; description: string }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <EmptyState
        title={title}
        description={description}
        action={
          <Link href="/flights" className={primaryButton}>
            Search flights
          </Link>
        }
      />
    </main>
  );
}

function LegCard({ label, leg }: { label: string; leg: BookingLeg }) {
  const { flight, cabin } = leg;
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-brand-tan/15 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-steel">
          {label} · {flight.airline.name} {flight.flightNumber} · {cabin.cabinClass}
        </p>
        <p className="mt-1 text-base font-semibold text-foreground">
          {flight.origin.iataCode} → {flight.destination.iataCode}
        </p>
      </div>
      <div className="sm:text-right">
        <p>Departs {formatInZone(flight.departure.utc, flight.departure.timeZone)}</p>
        <p>Arrives {formatInZone(flight.arrival.utc, flight.arrival.timeZone)}</p>
        <p className="text-muted-foreground">{formatDuration(flight.durationMinutes)} · local airport times</p>
      </div>
    </div>
  );
}

/** FLT-19, FLT-21, FLT-22: passenger details → summary → seat hold → checkout. */
export default async function BookFlightPage({ params, searchParams }: PageProps) {
  const { flightId } = await params;
  const sp = await searchParams;

  const cabin = cabinOf(sp.cabin);
  const returnId = one(sp.returnFlightId);
  const returnCabin = cabinOf(sp.returnCabin);
  if (!cabin || (returnId && !returnCabin)) {
    return <Problem title="Choose a cabin first" description="Pick a flight and cabin from the search results to start booking." />;
  }

  const [outFlight, retFlight] = await Promise.all([
    getFlight(flightId),
    returnId ? getFlight(returnId) : Promise.resolve(null),
  ]);
  if (!outFlight || (returnId && !retFlight)) notFound();

  const outCabin = outFlight.cabins.find((c) => c.cabinClass === cabin);
  const retCabin = retFlight?.cabins.find((c) => c.cabinClass === returnCabin);
  if (!outCabin || (retFlight && !retCabin)) {
    return <Problem title="Cabin not available" description="This flight does not offer the selected cabin. Please search again." />;
  }
  if (outFlight.status !== "Scheduled" || (retFlight && retFlight.status !== "Scheduled")) {
    return <Problem title="This flight can no longer be booked" description="It was cancelled or has already departed." />;
  }

  const adults = count(sp.adults, 1, 1);
  const counts = {
    adults,
    children: count(sp.children, 0, 0),
    infants: Math.min(count(sp.infants, 0, 0), adults), // FLT-12b: no more infants than adults
  };

  const outbound: BookingLeg = { flight: outFlight, cabin: outCabin };
  const inbound: BookingLeg | undefined = retFlight && retCabin ? { flight: retFlight, cabin: retCabin } : undefined;

  // back to the same search (the details page links straight here without the search params)
  const back = new URLSearchParams({
    origin: outFlight.origin.iataCode,
    destination: outFlight.destination.iataCode,
    departureDate: outFlight.departure.local.slice(0, 10),
    adults: String(counts.adults),
    children: String(counts.children),
    infants: String(counts.infants),
  });
  if (retFlight) back.set("returnDate", retFlight.departure.local.slice(0, 10));
  const searchHref = `/flights?${back.toString()}`;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Book your flight</h1>
        <p className="mt-1 text-muted-foreground">{inbound ? "Round trip: one booking, one payment." : "One-way trip."}</p>
      </header>

      <section className={`${card} flex flex-col gap-3`} aria-label="Selected flights">
        <LegCard label="Outbound" leg={outbound} />
        {inbound && <LegCard label="Return" leg={inbound} />}
      </section>

      <BookingWizard outbound={outbound} inbound={inbound} counts={counts} searchHref={searchHref} />
    </main>
  );
}
