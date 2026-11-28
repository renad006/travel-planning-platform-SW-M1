"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { flightsApi } from "../api";
import { formatMoney } from "../format";
import { passengerQuery, toQueryString } from "../search-params";
import type { FlightSearchParams, PageOf, SearchCabin, SearchFlight, SearchResponse } from "../types";
import { FlightCard } from "./FlightCard";

type Props = {
  params: FlightSearchParams;
  /** Server-rendered results (search page). Without it, the component fetches on its own (Member 6, ITN-26). */
  initialData?: SearchResponse | null;
  initialErrors?: string[] | null;
  /** true on /flights: paging changes the URL. false when embedded elsewhere: paging stays inside the component. */
  syncUrl?: boolean;
};

type Choice = { flightId: string; cabin: SearchCabin };

const linkButton =
  "inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90";

/** FLT-11 / FLT-12: one-way or round-trip results, 10 per page (GEN-05), with Book / Select actions. */
export function FlightResults({ params, initialData = null, initialErrors = null, syncUrl = false }: Props) {
  const router = useRouter();
  const [data, setData] = useState<SearchResponse | null>(initialData);
  const [errors, setErrors] = useState<string[] | null>(initialErrors);
  const [loading, setLoading] = useState(!initialData && !initialErrors);
  const [page, setPage] = useState(params.page ?? 1);
  const [outPick, setOutPick] = useState<Choice | null>(null);
  const [retPick, setRetPick] = useState<Choice | null>(null);

  const isRoundTrip = !!params.returnDate;
  const pq = passengerQuery(params);
  const paramsKey = useMemo(() => toQueryString({ ...params, page: undefined }), [params]);

  // Server re-rendered the page with new results (search page mode).
  useEffect(() => {
    if (!syncUrl) return;
    setData(initialData);
    setErrors(initialErrors);
    setLoading(false);
    setOutPick(null);
    setRetPick(null);
  }, [syncUrl, initialData, initialErrors]);

  // Embedded mode: fetch on the client.
  useEffect(() => {
    if (syncUrl) return;
    let active = true;
    setLoading(true);
    setErrors(null);
    flightsApi
      .search({ ...params, page })
      .then((res) => {
        if (!active) return;
        setData(res);
        setOutPick(null);
        setRetPick(null);
      })
      .catch((e) => active && setErrors(e instanceof ApiError ? e.messages : ["Could not load flights. Please try again."]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncUrl, paramsKey, page]);

  function goToPage(next: number) {
    if (syncUrl) router.push(`/flights?${toQueryString({ ...params, page: next })}`);
    else setPage(next);
  }

  // TODO: replace with Member 1's <LoadingState/>, <ErrorState/>, <EmptyState/>, <Pagination/> once merged.
  if (loading) return <p className="py-8 text-center text-muted-foreground">Searching flights…</p>;
  if (errors)
    return (
      <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-4 font-medium text-destructive">
        {errors.map((m) => (
          <p key={m}>{m}</p>
        ))}
      </div>
    );
  if (!data) return null;

  const currentPage = data.outbound.page;
  const totalPages = Math.max(data.outbound.totalPages, data.return?.totalPages ?? 0);

  const bookHref = (outbound: Choice, ret?: Choice) => {
    const q = new URLSearchParams(pq);
    q.set("cabin", outbound.cabin.cabinClass);
    if (ret) {
      q.set("returnFlightId", ret.flightId);
      q.set("returnCabin", ret.cabin.cabinClass);
    }
    return `/flights/book/${outbound.flightId}?${q.toString()}`;
  };

  const leg = (title: string, result: PageOf<SearchFlight>, pick: Choice | null, setPick: (p: Choice) => void) => (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">
        {title} <span className="text-sm font-normal text-muted-foreground">({result.total} found)</span>
      </h2>
      {result.data.length === 0 ? (
        <div className="rounded-md border border-dashed border-border p-6 text-center">
          <p className="font-medium">{result.message ?? "No flights found"}</p>
          <p className="text-sm text-muted-foreground">Try another date, fewer passengers or remove some filters.</p>
        </div>
      ) : (
        result.data.map((f) => (
          <FlightCard
            key={f._id}
            flight={f}
            passengerQuery={pq}
            selectedCabinId={pick?.flightId === f._id ? pick.cabin.cabinId : undefined}
            renderAction={(cabin) =>
              isRoundTrip ? (
                <Button
                  type="button"
                  variant={pick?.cabin.cabinId === cabin.cabinId ? "default" : "outline"}
                  onClick={() => setPick({ flightId: f._id, cabin })}
                >
                  {pick?.cabin.cabinId === cabin.cabinId ? "Selected" : "Select"}
                </Button>
              ) : (
                <Link href={bookHref({ flightId: f._id, cabin })} className={linkButton}>
                  Book
                </Link>
              )
            }
          />
        ))
      )}
    </section>
  );

  return (
    <div className="flex flex-col gap-6">
      {leg(isRoundTrip ? "Outbound flights" : "Flights", data.outbound, outPick, setOutPick)}
      {isRoundTrip && data.return && leg("Return flights", data.return, retPick, setRetPick)}

      {isRoundTrip && (
        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4 shadow-md">
          <p className="text-sm">
            {outPick && retPick
              ? `Total for all passengers: ${formatMoney(outPick.cabin.totalPrice + retPick.cabin.totalPrice)}`
              : "Select one outbound and one return flight."}
          </p>
          {outPick && retPick ? (
            <Link href={bookHref(outPick, retPick)} className={linkButton}>
              Book round trip
            </Link>
          ) : (
            <Button type="button" disabled>
              Book round trip
            </Button>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-3" aria-label="Pagination">
          <Button type="button" variant="outline" disabled={currentPage <= 1} onClick={() => goToPage(currentPage - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            disabled={currentPage >= totalPages}
            onClick={() => goToPage(currentPage + 1)}
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}