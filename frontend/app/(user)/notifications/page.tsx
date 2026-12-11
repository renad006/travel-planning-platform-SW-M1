import type { Metadata } from "next";
import NotificationsList from "@/features/notifications/NotificationsList";

export const metadata: Metadata = { title: "Notifications | Travel Platform" };

export default function NotificationsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12">
      <div className="mb-5 h-1.5 w-16 rounded-full bg-brand-maroon" />
      <h1 className="text-3xl font-bold text-foreground">Notifications</h1>
      <p className="mt-2 text-sm text-muted-foreground">Updates about your account and bookings.</p>
      <div className="mt-8">
        <NotificationsList />
      </div>
    </div>
  );
}