// Server-side reads of the signed-in user's own bookings (dynamic SSR pages).
import { notFound, redirect } from "next/navigation";
import { ApiError } from "@/lib/api";
import { serverGet } from "@/lib/api.server";
import type { Paginated } from "@/lib/types";
import type { BookingGroup, FlightBooking } from "./types";

async function getOwn<T>(path: string, returnTo: string, params?: Record<string, string | number>): Promise<T> {
  try {
    return await serverGet<T>(path, { params });
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.statusCode === 401) redirect(`/login?returnTo=${encodeURIComponent(returnTo)}`);
      // 404 = not found or not mine; 400 = malformed id
      if (e.statusCode === 404 || e.statusCode === 400) notFound();
    }
    throw e;
  }
}

/** FLT-25: one group, paginated (page size 10, GEN-05). */
export function listMyFlightBookings(group: BookingGroup, page: number, limit = 10) {
  return getOwn<Paginated<FlightBooking>>("/api/flight-bookings", "/bookings/flights", { group, page, limit });
}

export function getMyFlightBooking(id: string) {
  return getOwn<FlightBooking>(`/api/flight-bookings/${id}`, `/bookings/flights/${id}`);
}
