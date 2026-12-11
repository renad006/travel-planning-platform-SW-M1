import { api, ApiError } from "@/lib/api";

export type Itinerary = {
  id: string;
  title: string;
  countries: string[];
  startDate: string;
  visibility: "private" | "public";
  isHidden: boolean;
  daysCount: number;
  updatedAt: string;
  createdAt: string;
};

export type PaginatedResponse<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
};

export type Activity = {
  _id: string;
  name: string;
  description?: string;
  time?: string;
  cost?: number;
  currency?: string;
  images: string[];
};

// --- Budget & Transport Types ---
export type BudgetCategory = 'food' | 'accommodation' | 'in-city-transport' | 'activities';

export type BudgetEntry = {
  _id: string;
  category: BudgetCategory;
  amount: number;
  currency: string;
};

export type TransportCost = {
  _id: string;
  mode: string;
  fromCity: string;
  toCity: string;
  amount: number;
  currency: string;
};

export type BudgetSummary = {
  itineraryId: string;
  title: string;
  total: Record<string, number>;
  byCategory: Record<string, Record<string, number>>;
  rateDate: string;
  stale: boolean;
  warning?: string;
};

// --- Itinerary Types ---
export type ItineraryDay = {
  _id: string;
  dayNumber: number;
  city: string;
  notes?: string;
  date: string;
  groupDayCount: number;
  groupBudgetSubtotal: { total: Record<string, number> };
  activities: Activity[];
  budgetEntries: BudgetEntry[];      // Added Phase 3
  transportCosts: TransportCost[];    // Added Phase 3
};

export type ItineraryDetails = Itinerary & {
  days: ItineraryDay[];
};

// --- Public Itinerary Types ---
export type PublicItinerary = Itinerary & {
  authorName?: string;
};

export type PublicItineraryDetails = ItineraryDetails & {
  authorName?: string;
};

// --- Itinerary Functions ---
export async function getMyItineraries(page = 1, limit = 10) {
  return api.get<PaginatedResponse<Itinerary>>("/api/itineraries", {
    params: { page, limit },
  });
}

export async function createItinerary(data: { title: string; countries: string[]; startDate: string }) {
  return api.post<Itinerary>("/api/itineraries", data);
}

export async function deleteItinerary(id: string) {
  return api.delete(`/api/itineraries/${id}`);
}

export async function getItinerary(id: string) {
  return api.get<ItineraryDetails>(`/api/itineraries/${id}`);
}

export async function updateVisibility(itineraryId: string, visibility: 'public' | 'private') {
  // Corrected endpoint to match Member 3's route
  return api.patch(`/api/itineraries/${itineraryId}/visibility`, { visibility });
}

// --- Day Functions ---
export async function addDay(itineraryId: string, data: { city: string; notes?: string }) {
  return api.post<ItineraryDetails>(`/api/itineraries/${itineraryId}/days`, data);
}

export async function deleteDay(itineraryId: string, dayId: string) {
  return api.delete<ItineraryDetails>(`/api/itineraries/${itineraryId}/days/${dayId}`);
}

export async function reorderDay(itineraryId: string, dayId: string, newDayNumber: number) {
  return api.patch<ItineraryDetails>(`/api/itineraries/${itineraryId}/days/${dayId}/reorder`, { newDayNumber });
}

// --- Activity Functions ---
export async function addActivity(itineraryId: string, dayId: string, data: Partial<Activity>) {
  return api.post<ItineraryDetails>(`/api/itineraries/${itineraryId}/days/${dayId}/activities`, data);
}

export async function deleteActivity(itineraryId: string, dayId: string, activityId: string) {
  return api.delete<ItineraryDetails>(`/api/itineraries/${itineraryId}/days/${dayId}/activities/${activityId}`);
}

export async function uploadActivityImage(itineraryId: string, dayId: string, activityId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return api.post<ItineraryDetails>(`/api/itineraries/${itineraryId}/days/${dayId}/activities/${activityId}/images`, formData);
}

export async function deleteActivityImage(itineraryId: string, dayId: string, activityId: string, imageUrl: string) {
  const res = await fetch(`/api/itineraries/${itineraryId}/days/${dayId}/activities/${activityId}/images`, {
    method: "DELETE",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageUrl }),
  });
  if (!res.ok) throw new Error("Failed to delete image");
  return res.json() as Promise<ItineraryDetails>;
}

// --- Budget & Transport Functions ---
export async function addBudgetEntry(itineraryId: string, dayId: string, data: { category: BudgetCategory; amount: number; currency: string }) {
  // Corrected endpoint to match Member 3's route
  return api.post<unknown>(`/api/itineraries/${itineraryId}/days/${dayId}/budget-entries`, data);
}

export async function deleteBudgetEntry(itineraryId: string, dayId: string, entryId: string) {
  return api.delete<ItineraryDetails>(`/api/itineraries/${itineraryId}/days/${dayId}/budget-entries/${entryId}`);
}

export async function addTransportCost(itineraryId: string, dayId: string, data: Omit<TransportCost, '_id'>) {
  return api.post<unknown>(`/api/itineraries/${itineraryId}/days/${dayId}/transport-costs`, data);
}

export async function deleteTransportCost(itineraryId: string, dayId: string, costId: string) {
  return api.delete<ItineraryDetails>(`/api/itineraries/${itineraryId}/days/${dayId}/transport-costs/${costId}`);
}

export async function getBudgetSummary(itineraryId: string, currency?: string) {
  const params = currency ? { currency } : undefined;
  return api.get<BudgetSummary>(`/api/itineraries/${itineraryId}/budget-summary`, { params });
}

export async function searchItineraryFlights(itineraryId: string, origin: string) {
  return api.get<unknown>(`/api/itineraries/${itineraryId}/flights`, {
    params: { origin, adults: 1 },
  });
}

export async function searchItineraryHotels(itineraryId: string, dayId: string, guests: number) {
  return api.get<unknown>(`/api/itineraries/${itineraryId}/hotels`, {
    params: { dayId, guests, rooms: 1 },
  });
}

// --- Public Itinerary Functions ---
export async function getPublicItineraries(params: { q?: string; minDays?: number; maxDays?: number; page?: number }) {
  return api.get<PaginatedResponse<PublicItinerary>>("/api/shared-itineraries", { params });
}

export async function getPublicItinerary(id: string) {
  return api.get<PublicItineraryDetails>(`/api/shared-itineraries/${id}`);
}

export async function cloneItinerary(id: string) {
  return api.post<Itinerary>(`/api/shared-itineraries/${id}/clone`);
}


// --- Helpers ---
export function errorText(err: unknown, fallback: string): string {
  return err instanceof ApiError ? err.messages.join(", ") : fallback;
}

export function formatMoney(total: unknown): string {
  if (!total || typeof total !== "object") return "0.00";
  const t = total as Record<string, unknown>;
  if (typeof t.amount === "number" && typeof t.currency === "string") {
    return `${t.amount.toFixed(2)} ${t.currency}`;
  }
  const parts = Object.entries(t)
    .filter(([, v]) => typeof v === "number")
    .map(([c, v]) => `${(v as number).toFixed(2)} ${c}`);
  return parts.length ? parts.join(" + ") : "0.00";
}

// --- Update Functions (ITN-01, ITN-05, ITN-10, ITN-16) ---
export async function updateItinerary(id: string, data: { title?: string; countries?: string[]; startDate?: string }) {
  return api.patch<unknown>(`/api/itineraries/${id}`, data);
}

export async function updateDay(itineraryId: string, dayId: string, data: { city?: string; notes?: string }) {
  return api.patch<unknown>(`/api/itineraries/${itineraryId}/days/${dayId}`, data);
}

export async function updateActivity(itineraryId: string, dayId: string, activityId: string, data: Partial<Activity>) {
  return api.patch<unknown>(`/api/itineraries/${itineraryId}/days/${dayId}/activities/${activityId}`, data);
}

export async function updateBudgetEntry(itineraryId: string, dayId: string, entryId: string, data: { category?: BudgetCategory; amount?: number; currency?: string }) {
  return api.patch<unknown>(`/api/itineraries/${itineraryId}/days/${dayId}/budget-entries/${entryId}`, data);
}

export async function updateTransportCost(itineraryId: string, dayId: string, costId: string, data: Partial<Omit<TransportCost, "_id">>) {
  return api.patch<unknown>(`/api/itineraries/${itineraryId}/days/${dayId}/transport-costs/${costId}`, data);
}
