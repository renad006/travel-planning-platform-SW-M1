import { api } from "@/lib/api";
import type { AdminBookingsPage, BookingFilters } from "./types";

export function listAdminBookings(
  filters: BookingFilters,
  page: number,
  limit: number,
): Promise<AdminBookingsPage> {
  const q = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  if (filters.type) q.set("type", filters.type);
  if (filters.status) q.set("status", filters.status);
  if (filters.from) q.set("from", filters.from);
  if (filters.to) q.set("to", filters.to);
  return api.get<AdminBookingsPage>(`/api/admin/bookings?${q.toString()}`);
}