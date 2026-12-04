import { api } from "@/lib/api";
import type {
  AirlinesPage,
  City,
  Country,
  CreateAirlineInput,
  CreateHotelInput,
  CreateModeratorInput,
  HotelsPage,
} from "./types";

export function listAdminHotels(page = 1, limit = 100) {
  return api.get<HotelsPage>(
    `/api/admin/hotels?page=${page}&limit=${limit}&sortBy=name&sortOrder=asc`,
  );
}

export function listActiveAirlines(page = 1, limit = 100) {
  return api.get<AirlinesPage>(`/api/airlines?page=${page}&limit=${limit}`);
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