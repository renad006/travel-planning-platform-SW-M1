// Client calls to the Flight Bookings backend. Always through lib/api.ts.
import { api } from "@/lib/api";
import type { BookingQuote, CancellationPreview, CreateFlightBookingBody, FlightBooking } from "./types";

export const flightBookingsApi = {
  /** FLT-19, FLT-21: validates passengers + baggage and prices them. Reserves nothing. */
  quote: (body: CreateFlightBookingBody) => api.post<BookingQuote>("/api/flight-bookings", body),

  /** FLT-22: reserves the seats for 10 minutes, returns the Pending Payment booking. */
  hold: (body: CreateFlightBookingBody) => api.post<FlightBooking>("/api/flight-bookings/hold", body),

  /** FLT-26: the refund the user would get if they cancel now (airline tiers). */
  cancellationPreview: (id: string) =>
    api.get<CancellationPreview>(`/api/flight-bookings/${id}/cancellation-preview`),

  /** FLT-26 / PAY-03: cancels a Confirmed booking before departure and creates the refund. */
  cancel: (id: string, reason?: string) =>
    api.post<FlightBooking>(`/api/flight-bookings/${id}/cancel`, reason ? { reason } : {}),
};
