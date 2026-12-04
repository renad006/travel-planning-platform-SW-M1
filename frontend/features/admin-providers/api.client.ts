import { api } from "@/lib/api";
import type {
  AdminAirlinesPage,
  AirlinesPage,
  City,
  Country,
  CreateAirlineInput,
  CreateHotelInput,
  CreateModeratorInput,
  HotelsPage,
  ProviderType,
} from "./types";

export function listAdminHotels(page = 1, limit = 100) {
  return api.get<HotelsPage>(
    `/api/admin/hotels?page=${page}&limit=${limit}&sortBy=name&sortOrder=asc`,
  );
}

export function listAdminAirlines(page = 1, limit = 10) {
  return api.get<AdminAirlinesPage>(
    `/api/admin/airlines?page=${page}&limit=${limit}&sortBy=name&sortOrder=asc`,
  );
}

export function listActiveAirlines(page = 1, limit = 100) {
  return api.get<AirlinesPage>(`/api/airlines?page=${page}&limit=${limit}`);
}

export function setProviderActive(
  type: ProviderType,
  id: string,
  active: boolean,
) {
  return api.patch<Record<string, unknown>>(
    `/api/admin/providers/${type}/${id}/${active ? "reactivate" : "deactivate"}`,
    {},
  );
}

export function createModerator(input: CreateModeratorInput) {
  return api.post<Record<string, unknown>>("/api/admin/moderators", input);
}

export function listCountries() {
  return api.get<Country[]>("/api/countries");
}

export function listCities(countryCode: string) {
  return api.get<City[]>(
    `/api/cities?countryCode=${encodeURIComponent(countryCode)}`,
  );
}

export function createAirline(input: CreateAirlineInput) {
  return api.post<Record<string, unknown>>("/api/airlines", input);
}

export function createHotel(input: CreateHotelInput) {
  return api.post<Record<string, unknown>>("/api/hotels", input);
}