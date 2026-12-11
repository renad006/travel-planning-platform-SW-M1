// All calls to the Airlines & Flights backend (client components).
// Rule: always through lib/api.ts, paths start with /api/.
import { api } from "@/lib/api";
import { toApiParams } from "./search-params";
import type {
  Airline,
  AirlineFlight,
  AirlineSummary,
  Airport,
  BaggagePolicy,
  CabinClass,
  CancellationTier,
  FlightBookingsResponse,
  FlightDetails,
  FlightSearchParams,
  FlightStatus,
  PageOf,
  SearchResponse,
} from "./types";

export const flightsApi = {
  // ---------- public ----------
  /** FLT-02: read-only airport list. */
  searchAirports: (search: string) =>
    api.get<PageOf<Airport>>("/api/airports", { params: { search, limit: 10 } }),

  /** Active airlines (airline filter on the search page). */
  listAirlines: (search?: string) =>
    api.get<PageOf<AirlineSummary>>("/api/airlines", { params: { search, limit: 100 } }),

  /** FLT-11, FLT-12, FLT-15 */
  search: (p: FlightSearchParams) =>
    api.get<SearchResponse>("/api/flights/search", { params: toApiParams(p) }),

  /** FLT-17 */
  getFlight: (id: string) => api.get<FlightDetails>(`/api/flights/${id}`),

  // ---------- airline dashboard (moderator) ----------
  getAirline: (id: string) => api.get<Airline>(`/api/airlines/${id}`),

  /** FLT-01 */
  updateAirline: (id: string, body: { name?: string; iataCode?: string }) =>
    api.patch<Airline>(`/api/airlines/${id}`, body),

  /** FLT-01 + GEN-08: form field must be called "file". */
  uploadLogo: (id: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post<Airline>(`/api/airlines/${id}/logo`, form);
  },

  /** FLT-08 */
  setBaggagePolicy: (id: string, body: BaggagePolicy) =>
    api.put<Airline>(`/api/airlines/${id}/baggage-policy`, body),

  /** FLT-09 */
  setCancellationPolicy: (id: string, rules: CancellationTier[]) =>
    api.put<Airline>(`/api/airlines/${id}/cancellation-policy`, { rules }),

  /** Dashboard list, every status (FLT-30). */
  listAirlineFlights: (airlineId: string, params: { status?: FlightStatus; page?: number }) =>
    api.get<PageOf<AirlineFlight>>(`/api/airlines/${airlineId}/flights`, { params }),

  /** FLT-03: times are LOCAL "YYYY-MM-DDTHH:mm" at each airport. */
  createFlight: (body: {
    flightNumber: string;
    originAirport: string;
    destinationAirport: string;
    departureTime: string;
    arrivalTime: string;
  }) => api.post<{ _id: string }>("/api/flights", body),

  /** FLT-05: when airports change, both times must be sent again. */
  updateFlight: (
    id: string,
    body: { originAirport?: string; destinationAirport?: string; departureTime?: string; arrivalTime?: string },
  ) => api.patch<{ _id: string }>(`/api/flights/${id}`, body),

  /** FLT-06 */
  cancelFlight: (id: string) => api.post<{ _id: string; status: FlightStatus }>(`/api/flights/${id}/cancel`),

  /** FLT-04 */
  addCabin: (
    flightId: string,
    body: { cabinClass: CabinClass; totalSeats: number; price: number; freeBags: number; maxWeightKg: number },
  ) => api.post(`/api/flights/${flightId}/cabins`, body),

  /** FLT-05 */
  updateCabin: (
    flightId: string,
    cabinId: string,
    body: { totalSeats?: number; price?: number; freeBags?: number; maxWeightKg?: number },
  ) => api.patch(`/api/flights/${flightId}/cabins/${cabinId}`, body),

  /** FLT-29 */
  getFlightBookings: (flightId: string, page = 1) =>
    api.get<FlightBookingsResponse>(`/api/flights/${flightId}/bookings`, { params: { page } }),

  /** FLT-29: plain link (same origin through the Next.js rewrite, so the login cookie is sent). */
  passengersExportUrl: (flightId: string) => `/api/flights/${flightId}/passengers/export`,
};
