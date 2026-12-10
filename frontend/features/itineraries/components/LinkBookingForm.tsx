"use client";

// ITN-27 (bonus): link one of my confirmed hotel/flight bookings to a day, or unlink it.
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ItineraryDetails, errorText, getItinerary } from "../api";

type Entry = {
  _id: string;
  amount: number;
  currency: string;
  bookingId?: string;
  bookingType?: string;
};

// the few fields read from the hotel / flight booking lists
type RawBooking = {
  _id?: string;
  id?: string;
  status?: unknown;
  reference?: string;
  hotelId?: { name?: string } | null;
  checkIn?: string;
  checkOut?: string;
  segments?: { departureTime?: string }[];
};

type Option = {
  id: string;
  type: "hotel" | "flight";
  title: string;
  detail: string;
};

// accepts an array, {items: []}, or groups like {upcoming: [], past: []}
function flatten(data: unknown): RawBooking[] {
  if (Array.isArray(data)) return data as RawBooking[];
  if (data && typeof data === "object") {
    const o = data as Record<string, unknown>;
    if (Array.isArray(o.items)) return o.items as RawBooking[];
    return Object.values(o).filter(Array.isArray).flat() as RawBooking[];
  }
  return [];
}

const isLinkable = (status: unknown) => /confirm|complet/i.test(String(status ?? ""));
const dateText = (v: unknown) => (v ? new Date(String(v)).toLocaleDateString("en-GB") : "");

export function LinkBookingForm({
  itineraryId,
  dayId,
  entries,
  onUpdate,
}: {
  itineraryId: string;
  dayId: string;
  entries: Entry[];
  onUpdate: (updated: ItineraryDetails) => void;
}) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<Option[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const linked = entries.filter((e) => e.bookingId);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      const found: Option[] = [];
      try {
        const hotels = flatten(await api.get<unknown>("/api/hotel-bookings"));
        for (const b of hotels) {
          if (!isLinkable(b.status) || !b._id) continue;
          found.push({
            id: b._id,
            type: "hotel",
            title: `Hotel: ${b.hotelId?.name ?? "Hotel"}`,
            detail: `${dateText(b.checkIn)} to ${dateText(b.checkOut)} · ${b.reference ?? ""}`,
          });
        }
      } catch {
        /* hotel list unavailable */
      }
      try {
        const flights = flatten(await api.get<unknown>("/api/flight-bookings"));
        for (const b of flights) {
          const id = b._id ?? b.id;
          if (!isLinkable(b.status) || !id) continue;
          const first = b.segments?.[0];
          found.push({
            id,
            type: "flight",
            title: `Flight: ${b.reference ?? "booking"}`,
            detail: first?.departureTime ? `Departs ${dateText(first.departureTime)}` : "",
          });
        }
      } catch {
        /* flight list unavailable */
      }
      if (!cancelled) {
        setOptions(found);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  async function link(o: Option) {
    setBusy(true);
    setError("");
    try {
      await api.post(`/api/itineraries/${itineraryId}/days/${dayId}/bookings`, {
        type: o.type,
        bookingId: o.id,
      });
      onUpdate(await getItinerary(itineraryId));
      setOpen(false);
    } catch (e) {
      setError(errorText(e, "Could not link this booking")); // e.g. "does not cover this day"
    } finally {
      setBusy(false);
    }
  }

  async function unlink(e: Entry) {
    setBusy(true);
    setError("");
    try {
      await api.delete(`/api/itineraries/${itineraryId}/days/${dayId}/bookings/${e.bookingId}`);
      onUpdate(await getItinerary(itineraryId));
    } catch (err) {
      setError(errorText(err, "Could not unlink this booking"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 rounded-xl bg-muted/30 p-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-semibold">Linked bookings</h4>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-xs font-semibold text-brand-maroon hover:underline"
        >
          {open ? "Cancel" : "+ Link booking"}
        </button>
      </div>

      {linked.length === 0 && !open && (
        <p className="mt-2 text-muted-foreground italic">No booking linked to this day.</p>
      )}

      {linked.length > 0 && (
        <ul className="mt-2 space-y-1">
          {linked.map((e) => (
            <li key={e._id} className="flex items-center justify-between gap-2 rounded bg-muted/20 px-2 py-1">
              <span>
                <span className="mr-2 rounded-full bg-brand-tan/30 px-2 py-0.5 text-xs font-semibold uppercase text-brand-coffee">
                  {e.bookingType}
                </span>
                {e.amount} {e.currency}
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={() => unlink(e)}
                className="text-xs text-destructive hover:underline disabled:opacity-50"
              >
                Unlink
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <div className="mt-3 border-t border-border/50 pt-3">
          {loading ? (
            <p>Loading your bookings...</p>
          ) : options.length === 0 ? (
            <p>You have no confirmed bookings to link.</p>
          ) : (
            <ul className="space-y-2">
              {options.map((o) => (
                <li key={`${o.type}-${o.id}`} className="flex items-center justify-between gap-2">
                  <span>
                    <span className="font-medium">{o.title}</span>
                    <span className="block text-xs text-muted-foreground">{o.detail}</span>
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => link(o)}
                    className="rounded-full bg-brand-maroon px-3 py-1 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    Link
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {error && <p role="alert" className="mt-2 font-medium text-destructive">{error}</p>}
    </div>
  );
}