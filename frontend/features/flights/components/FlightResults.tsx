"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Pagination } from "@/components/ui/pagination";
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

  // "Try again" after an error in embedded mode: bumping this re-runs the fetch.
  const [attempt, setAttempt] = useState(0);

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
  }, [syncUrl, resultKey, attempt]);

  // Search page: the server already sent this page's results. Embedded: use the matching client result.
  const fresh = !syncUrl && client?.key === resultKey ? client : null;
  const data = syncUrl ? initialData : (fresh?.data ?? null);
  const errors = syncUrl ? initialErrors : (fresh?.errors ?? null);
  const loading = syncUrl ? !initialData && !initialErrors : !fresh;

  // GEN-16 / GEN-04 / GEN-05: Member 1's shared Loading, Error, Empty and Pagination components.
  if (loading) return <LoadingState label="Searching flights..." />;
  if (errors)
    return (
      <ErrorState
        message={errors.join(" ")}
        onRetry={
          syncUrl
            ? () => router.refresh()
            : () => {
                setClient(null);
                setAttempt((n) => n + 1);
              }
        }
      />
    );
  if (!data) return null;

  // one page control for both legs of a round trip (the backend pages them together)
  const currentPage = data.outbound.page;
  const limit = data.outbound.limit;
  const total = Math.max(data.outbound.total, data.return?.total ?? 0);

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
        <EmptyState
          title={result.message ?? "No flights found"}
          description="Try another date, fewer passengers or remove some filters."
        />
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

      <Pagination
        page={currentPage}
        limit={limit}
        total={total}
        {...(syncUrl
          ? { hrefFor: (p: number) => `/flights?${toQueryString({ ...params, page: p })}` }
          : { onPageChange: (p: number) => setPageState({ key: paramsKey, page: p }) })}
      />
    </div>
  );
}
