export type BookingType = "flight" | "hotel";

export type BookingStatus =
  | "pending_payment"
  | "confirmed"
  | "cancelled"
  | "expired"
  | "completed";

export interface AdminBooking {
  id: string;
  type: BookingType;
  reference: string | null;
  user: { id: string; name: string; email: string };
  provider: { id: string; name: string };
  startDate: string;
  endDate: string;
  amount: number;
  currency: string;
  status: BookingStatus;
  createdAt: string;
}

export interface AdminBookingsPage {
  items: AdminBooking[];
  total: number;
  page: number;
  limit: number;
}

export interface BookingFilters {
  type: "" | BookingType;
  status: "" | BookingStatus;
  from: string;
  to: string;
}