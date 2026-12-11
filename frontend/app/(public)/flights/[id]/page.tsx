import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ApiError } from "@/lib/api";
import { serverGet } from "@/lib/api.server";
import { FlightDetailsView } from "@/features/flights/components/FlightDetailsView";
import type { FlightDetails } from "@/features/flights/types";

// Dynamic SSR: seats left and status change all the time.
export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** One request per page render, shared by generateMetadata and the page. Unknown/invalid id => 404 page. */
const getFlight = cache(async (id: string): Promise<FlightDetails> => {
  try {
    return await serverGet<FlightDetails>(`/api/flights/${id}`);
  } catch (e) {
    if (e instanceof ApiError && (e.statusCode === 404 || e.statusCode === 400)) notFound();
    throw e;
  }
});

function count(v: string | string[] | undefined, fallback: number, min: number): number {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isInteger(n) && n >= min && n <= 9 ? n : fallback;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const f = await getFlight(id);
  return {
    title: `${f.airline.name} ${f.flightNumber}: ${f.origin.iataCode} → ${f.destination.iataCode}`,
    description: `Flight ${f.flightNumber} from ${f.origin.name ?? f.origin.iataCode} to ${
      f.destination.name ?? f.destination.iataCode
    }: times, cabins, prices, baggage and cancellation policy.`,
  };
}

/** FLT-17 */
export default async function FlightDetailsPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const sp = await searchParams;
  const flight = await getFlight(id);
  const adults = count(sp.adults, 1, 1);
  const passengers = {
    adults,
    children: count(sp.children, 0, 0),
    infants: Math.min(count(sp.infants, 0, 0), adults), // infants cannot exceed adults
  };

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8">
      <Link href="/flights" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        ← Back to flight search
      </Link>
      <FlightDetailsView flight={flight} passengers={passengers} />
    </main>
  );
}
