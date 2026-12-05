import { api } from "@/lib/api";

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

export type ItineraryDay = {
  _id: string;
  dayNumber: number;
  city: string;
  notes?: string;
  date: string;
  groupDayCount: number;
  groupBudgetSubtotal: { total: Record<string, number> };
  activities: Activity[];
};

export type ItineraryDetails = Itinerary & {
  days: ItineraryDay[];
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
  // Custom fetch because the shared api.delete doesn't support a request body
  const res = await fetch(`/api/itineraries/${itineraryId}/days/${dayId}/activities/${activityId}/images`, {
    method: "DELETE",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageUrl }),
  });
  if (!res.ok) throw new Error("Failed to delete image");
  return res.json() as Promise<ItineraryDetails>;
}