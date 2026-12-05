import { BookingsManager } from "@/features/admin-bookings/components/BookingsManager";

export default function AdminBookingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-foreground">All bookings</h1>
      <BookingsManager />
    </div>
  );
}