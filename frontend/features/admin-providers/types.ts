export type ProviderType = "airline" | "hotel";
export type ModeratorRole = "airline_moderator" | "hotel_moderator";

export interface HotelOption {
  _id: string;
  name: string;
  cityId: string;
  countryCode: string;
  isActive: boolean;
  createdAt: string;
}

export interface AirlineOption {
  _id: string;
  name: string;
  iataCode: string;
  isActive: boolean;
  logoUrl?: string;
  createdAt?: string;
}

// GET /api/admin/hotels
export interface HotelsPage {
  items: HotelOption[];
  total: number;
  page: number;
  limit: number;
}

// GET /api/admin/airlines (all airlines, including inactive)
export interface AdminAirlinesPage {
  items: AirlineOption[];
  total: number;
  page: number;
  limit: number;
}

// GET /api/airlines (active airlines only)
export interface AirlinesPage {
  data: AirlineOption[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CreateModeratorInput {
  name: string;
  email: string;
  role: ModeratorRole;
  providerId: string;
}

export interface Country {
  code: string;
  currency: string;
  name: string;
}

export interface City {
  cityId: string;
  countryCode: string;
  name: string;
}

export interface CreateAirlineInput {
  name: string;
  iataCode: string;
}

export interface CreateHotelInput {
  name: string;
  address: string;
  cityId: string;
  countryCode: string;
  description?: string;
  starClass?: number;
  amenities?: string[];
  checkInTime?: string;
  checkOutTime?: string;
}