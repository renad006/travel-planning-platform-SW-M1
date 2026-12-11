// Client calls to the Flight Bookings backend. Always through lib/api.ts.
import { api } from "@/lib/api";
import type { CreatePaymentResponse } from "@/features/payments/types";
import type {
  BookingQuote,
  CancellationPreview,
  ChangeOptions,
  CreateFlightBookingBody,
  FlightBooking,
  SeatChoice,
  SeatMap,
  SegmentDirection,
} from "./types";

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

  /** Re-read one booking (used while waiting for the payment webhook). */
  get: (id: string) => api.get<FlightBooking>(`/api/flight-bookings/${id}`),

  /** FLT-27: flights this booking can move to, with the fare difference. Read-only. */
  changeOptions: (id: string, segment: SegmentDirection, date?: string) =>
    api.get<ChangeOptions>(`/api/flight-bookings/${id}/change-options`, {
      params: { segment, ...(date ? { date } : {}) },
    }),

  /** FLT-27: same price or cheaper = done at once; dearer = returns pendingChange to pay. */
  changeFlight: (id: string, segment: SegmentDirection, flightId: string) =>
    api.patch<FlightBooking>(`/api/flight-bookings/${id}/change-flight`, { segment, flightId }),

  /** FLT-27: give up a change that is waiting for payment (releases the held seats). */
  cancelPendingChange: (id: string) => api.delete<FlightBooking>(`/api/flight-bookings/${id}/change-flight`),

  /** FLT-27: Stripe PaymentIntent for the price difference (Member 5's payments module). */
  payChange: (bookingId: string, changeId: string) =>
    api.post<CreatePaymentResponse>("/api/payments/flight-change", { bookingId, changeId }),

  /** FLT-28: seat map of one flight of a Confirmed booking. */
  seatMap: (id: string, segment: SegmentDirection) =>
    api.get<SeatMap>(`/api/flight-bookings/${id}/seat`, { params: { segment } }),

  /** FLT-28: choose or change one passenger's seat (3 picks per passenger, closes 24 h before departure). */
  selectSeat: (id: string, segment: SegmentDirection, passengerIndex: number, seat: string) =>
    api.patch<SeatChoice>(`/api/flight-bookings/${id}/seat`, { segment, passengerIndex, seat }),
};
