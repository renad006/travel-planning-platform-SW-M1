"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { useToast } from "@/components/ui/toast";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { flightBookingsApi } from "../api";
import { segmentTime } from "../format";
import { PASSENGER_LABEL } from "../passengers";
import { card, heading, muted } from "../styles";
import type { FlightBooking, SeatMap, SegmentDirection } from "../types";

function message(e: unknown): string {
  if (e instanceof ApiError) return e.messages.join(" ") || e.message;
  return "Something went wrong. Check your connection and try again.";
}

/** First passenger who needs a seat and has none, else the first who needs one. */
function nextPassenger(map: SeatMap, from = -1): number {
  const seated = map.passengers.filter((p) => p.needsSeat);
  const after = seated.find((p) => p.index > from && !p.seat);
  return (after ?? seated.find((p) => !p.seat) ?? seated[0])?.index ?? -1;
}

const LEGEND = [
  { label: "Available", className: "bg-card ring-1 ring-brand-navy/30" },
  { label: "Taken", className: "bg-brand-steel/25" },
  { label: "Your group", className: "bg-brand-tan" },
  { label: "Selected passenger", className: "bg-brand-maroon" },
];

/** FLT-28: choose or change a seat for each passenger of a Confirmed booking. */
export function SeatSelector({ booking, initialSegment }: { booking: FlightBooking; initialSegment: SegmentDirection }) {
  const toast = useToast();
  const isRoundTrip = booking.segments.length > 1;
  const [segment, setSegment] = useState<SegmentDirection>(initialSegment);
  const [map, setMap] = useState<SeatMap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const [confirmSeat, setConfirmSeat] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const flight = booking.segments.find((s) => s.direction === segment) ?? booking.segments[0];

  const load = useCallback(
    async (seg: SegmentDirection, keepActive?: number) => {
      setLoading(true);
      setError(null);
      try {
        const m = await flightBookingsApi.seatMap(booking.id, seg);
        setMap(m);
        setActive(keepActive ?? nextPassenger(m));
      } catch (e) {
        setMap(null);
        setError(message(e));
      } finally {
        setLoading(false);
      }
    },
    [booking.id],
  );

  // first load (later loads come from the tabs and after each choice)
  useEffect(() => {
    let live = true;
    flightBookingsApi
      .seatMap(booking.id, initialSegment)
      .then((m) => {
        if (!live) return;
        setMap(m);
        setActive(nextPassenger(m));
      })
      .catch((e) => live && setError(message(e)))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [booking.id, initialSegment]);

  const passenger = map?.passengers.find((p) => p.index === active) ?? null;
  const seatOwner = new Map((map?.passengers ?? []).filter((p) => p.seat).map((p) => [p.seat as string, p]));

  async function save(seat: string) {
    if (!map || !passenger) return;
    setSaving(true);
    try {
      const r = await flightBookingsApi.selectSeat(booking.id, segment, passenger.index, seat);
      setConfirmSeat(null);
      toast.success(
        `Seat ${r.seat} for ${r.passengerName}. ${r.picksLeft} change${r.picksLeft === 1 ? "" : "s"} left.`,
      );
      // reload so seats taken by other travellers meanwhile show up, then move to the next passenger
      const fresh = await flightBookingsApi.seatMap(booking.id, segment);
      setMap(fresh);
      setActive(nextPassenger(fresh, passenger.index));
    } catch (e) {
      setConfirmSeat(null);
      toast.error(message(e));
      void load(segment, passenger.index); // e.g. someone took the seat a moment ago
    } finally {
      setSaving(false);
    }
  }

  function onSeat(seat: string) {
    if (!map || !passenger || map.locked || saving) return;
    if (passenger.seat === seat) return;
    if (passenger.picksLeft <= 0) {
      toast.error(`${passenger.fullName} has used all ${map.maxPicksPerPassenger} seat choices.`);
      return;
    }
    if (passenger.seat) setConfirmSeat(seat); // a change uses one of the remaining picks
    else void save(seat);
  }

  return (
    <div className="flex flex-col gap-5">
      {isRoundTrip && (
        <nav aria-label="Flight" className="flex flex-wrap gap-2">
          {(["outbound", "return"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={segment === s}
              onClick={() => {
                if (s === segment) return;
                setSegment(s);
                void load(s);
              }}
              className={cn(
                "rounded-full px-5 py-2 text-sm font-semibold transition",
                segment === s
                  ? "bg-brand-navy text-white"
                  : "border border-brand-navy/20 text-brand-navy hover:bg-brand-tan/30",
              )}
            >
              {s === "outbound" ? "Outbound flight" : "Return flight"}
            </button>
          ))}
        </nav>
      )}

      <section className={card}>
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-steel">
          {segment === "return" ? "Return" : "Outbound"} · {flight.flightNumber} · {flight.cabinClass}
        </p>
        <p className="mt-1 font-semibold text-foreground">
          {flight.origin.iataCode} → {flight.destination.iataCode} · Departs{" "}
          {segmentTime(flight.departureTime, flight.origin.timeZone)}
        </p>
        <p className={muted}>
          Seats are free. Each passenger can choose up to 3 times (the first choice and 2 changes). Choosing closes 24
          hours before departure; anyone without a seat then gets one automatically.
        </p>
      </section>

      {loading ? (
        <LoadingState label="Loading the seat map..." />
      ) : error || !map ? (
        <ErrorState message={error ?? "Could not load the seat map."} onRetry={() => void load(segment)} />
      ) : (
        <>
          {map.locked && (
            <p role="status" className="rounded-xl border border-brand-coffee/30 bg-brand-tan/20 px-4 py-3 text-sm">
              Seat selection closed on {segmentTime(map.seatChangesClosedAt, flight.origin.timeZone)}. Every
              passenger now has a seat.
            </p>
          )}

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            {/* passengers */}
            <section className={`${card} h-fit`} aria-label="Passengers">
              <h2 className={`${heading} mb-1`}>Passengers</h2>
              <p className={`${muted} mb-3`}>
                {map.locked ? "Final seats." : "Pick a passenger, then tap a free seat."}
              </p>
              <ul className="flex flex-col gap-2">
                {map.passengers.map((p) => {
                  const isActive = p.index === active;
                  return (
                    <li key={p.index}>
                      <button
                        type="button"
                        disabled={!p.needsSeat || map.locked}
                        aria-pressed={isActive}
                        onClick={() => setActive(p.index)}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm transition",
                          isActive
                            ? "bg-brand-navy text-white"
                            : "bg-brand-tan/15 text-foreground hover:bg-brand-tan/35 disabled:hover:bg-brand-tan/15",
                          !p.needsSeat && "opacity-75",
                        )}
                      >
                        <span>
                          <span className="block font-semibold">{p.fullName}</span>
                          <span className={isActive ? "text-white/75" : "text-muted-foreground"}>
                            {PASSENGER_LABEL[p.type]}
                            {p.needsSeat && p.seat && !map.locked
                              ? ` · ${p.picksLeft} change${p.picksLeft === 1 ? "" : "s"} left`
                              : ""}
                            {p.seatSource === "auto" ? " · assigned automatically" : ""}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "shrink-0 rounded-lg px-3 py-1 font-mono text-sm font-bold",
                            isActive ? "bg-white/15" : "bg-card",
                          )}
                        >
                          {p.needsSeat ? (p.seat ?? "--") : "Lap"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {map.passengers.some((p) => !p.needsSeat) && (
                <p className={`${muted} mt-3`}>Infants sit on an adult&apos;s lap and do not get a seat.</p>
              )}
            </section>

            {/* seat map */}
            <section className={card} aria-label={`Seat map, ${map.cabinClass}`}>
              <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                {LEGEND.map((l) => (
                  <span key={l.label} className="flex items-center gap-1.5">
                    <span className={cn("inline-block size-3.5 rounded", l.className)} aria-hidden="true" />
                    {l.label}
                  </span>
                ))}
              </div>
              <div className="max-h-[32rem] overflow-auto rounded-xl bg-brand-tan/10 p-2 sm:p-3">
                <div
                  className="mx-auto grid w-full max-w-[20rem] gap-1 sm:gap-1.5"
                  style={{
                    // seats shrink on narrow phones (min 1.6rem) and stay 2.25rem on wider screens
                    gridTemplateColumns: `1.5rem ${map.columns
                      .map((c) =>
                        map.aisleAfter.includes(c) ? "minmax(1.6rem, 2.25rem) 0.75rem" : "minmax(1.6rem, 2.25rem)",
                      )
                      .join(" ")}`,
                  }}
                >
                  {/* header row with the seat letters */}
                  <span />
                  {map.columns.map((c) => (
                    <Fragment key={c}>
                      <span className="text-center text-xs font-semibold text-brand-steel">{c}</span>
                      {map.aisleAfter.includes(c) && <span />}
                    </Fragment>
                  ))}

                  {map.rows.map((r) => (
                    <Fragment key={r.row}>
                      <span className="self-center text-right text-xs tabular-nums text-muted-foreground">{r.row}</span>
                      {map.columns.map((c) => {
                        const s = r.seats.find((x) => x.seat === `${r.row}${c}`);
                        const owner = s ? seatOwner.get(s.seat) : undefined;
                        const isActiveSeat = !!s && passenger?.seat === s.seat;
                        const clickable = !!s && s.status === "available" && !map.locked && !!passenger;
                        return (
                          <Fragment key={c}>
                            {s ? (
                              <button
                                type="button"
                                disabled={!clickable || saving}
                                onClick={() => onSeat(s.seat)}
                                title={owner ? `${s.seat}: ${owner.fullName}` : `${s.seat}: ${s.status}`}
                                aria-label={`Seat ${s.seat}, ${owner ? owner.fullName : s.status}`}
                                className={cn(
                                  "h-8 rounded-lg text-[0.6rem] font-semibold transition sm:h-9 sm:text-[0.65rem]",
                                  s.status === "available" &&
                                    "bg-card text-brand-navy ring-1 ring-brand-navy/30 hover:bg-brand-navy hover:text-white disabled:hover:bg-card disabled:hover:text-brand-navy",
                                  s.status === "taken" && "cursor-not-allowed bg-brand-steel/25 text-transparent",
                                  s.status === "yours" && !isActiveSeat && "bg-brand-tan text-brand-navy",
                                  isActiveSeat && "bg-brand-maroon text-white",
                                )}
                              >
                                {s.status === "taken" ? "" : `${r.row}${c}`}
                              </button>
                            ) : (
                              <span />
                            )}
                            {map.aisleAfter.includes(c) && <span />}
                          </Fragment>
                        );
                      })}
                    </Fragment>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </>
      )}

      <ConfirmDialog
        open={!!confirmSeat && !!passenger}
        title="Change seat?"
        description={
          passenger && confirmSeat
            ? `Move ${passenger.fullName} from ${passenger.seat} to ${confirmSeat}? This uses 1 of ${passenger.picksLeft} remaining change${passenger.picksLeft === 1 ? "" : "s"}.`
            : undefined
        }
        confirmLabel={confirmSeat ? `Move to ${confirmSeat}` : "Change seat"}
        cancelLabel="Keep seat"
        loading={saving}
        onConfirm={() => confirmSeat && void save(confirmSeat)}
        onCancel={() => setConfirmSeat(null)}
      />
    </div>
  );
}
