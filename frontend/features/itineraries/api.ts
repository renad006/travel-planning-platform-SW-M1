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

export async function getMyItineraries(page = 1, limit = 10) {
  // Note: Your backend might return a raw array instead of { items, total }.
  // If it does, we will adjust this later. For now, we assume standard pagination.
  return api.get<PaginatedResponse<Itinerary>>("/api/itineraries", {
    params: { page, limit },
  });
}

export async function createItinerary(data: {
  title: string;
  countries: string[];
  startDate: string;
}) {
  return api.post<Itinerary>("/api/itineraries", data);
}

export async function deleteItinerary(id: string) {
  return api.delete(`/api/itineraries/${id}`);
}