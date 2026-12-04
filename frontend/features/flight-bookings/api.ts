// Client calls to the Flight Bookings backend. Always through lib/api.ts.
import { api } from "@/lib/api";
import type { BookingQuote, CreateFlightBookingBody, FlightBooking } from "./types";

export const flightBookingsApi = {
  /** FLT-19, FLT-21: validates passengers + baggage and prices them. Reserves nothing. */
  quote: (body: CreateFlightBookingBody) => api.post<BookingQuote>("/api/flight-bookings", body),

  /** FLT-22: reserves the seats for 10 minutes, returns the Pending Payment booking. */
  hold: (body: CreateFlightBookingBody) => api.post<FlightBooking>("/api/flight-bookings/hold", body),
};
