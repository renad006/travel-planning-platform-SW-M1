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
  const isRoundTrip = !!params.returnDate;
  const pq = passengerQuery(params);
  const paramsKey = useMemo(() => toQueryString({ ...params, page: undefined }), [params]);

  // Embedded mode: the current page belongs to one search; a new search starts again at page 1.
  const [pageState, setPageState] = useState({ key: paramsKey, page: params.page ?? 1 });
  const clientPage = pageState.key === paramsKey ? pageState.page : 1;

  // Which result set is on screen. Everything below is DERIVED from this key instead of being
  // reset by an effect (React lint: no setState directly inside useEffect).
  const resultKey = `${paramsKey}|${syncUrl ? (params.page ?? 1) : clientPage}`;

  // Embedded mode only: last client-side result, tagged with the request it answers.
  const [client, setClient] = useState<{ key: string; data: SearchResponse | null; errors: string[] | null } | null>(
    null,
  );

  // Round-trip choices, tagged with the result set they were made on (cleared automatically on a new search/page).
  const [picks, setPicks] = useState<{ key: string; out: Choice | null; ret: Choice | null }>({
    key: "",
    out: null,
    ret: null,
  });
  const outPick = picks.key === resultKey ? picks.out : null;
  const retPick = picks.key === resultKey ? picks.ret : null;
  const setOutPick = (c: Choice) => setPicks({ key: resultKey, out: c, ret: retPick });
  const setRetPick = (c: Choice) => setPicks({ key: resultKey, out: outPick, ret: c });

  // Embedded mode: fetch on the client. State is only set after the request finishes.
  useEffect(() => {
    if (syncUrl) return;
    let active = true;
    flightsApi
      .search({ ...params, page: clientPage })
      .then((res) => active && setClient({ key: resultKey, data: res, errors: null }))
      .catch(
        (e) =>
          active &&
          setClient({
            key: resultKey,
            data: null,
            errors: e instanceof ApiError ? e.messages : ["Could not load flights. Please try again."],
          }),
      );
    return () => {
      active = false;
    };
    // params is covered by resultKey (its query string), so it is left out on purpose
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncUrl, resultKey]);

  // Search page: the server already sent this page's results. Embedded: use the matching client result.
  const fresh = !syncUrl && client?.key === resultKey ? client : null;
  const data = syncUrl ? initialData : (fresh?.data ?? null);
  const errors = syncUrl ? initialErrors : (fresh?.errors ?? null);
  const loading = syncUrl ? !initialData && !initialErrors : !fresh;

  function goToPage(next: number) {
    if (syncUrl) router.push(`/flights?${toQueryString({ ...params, page: next })}`);
    else setPageState({ key: paramsKey, page: next });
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