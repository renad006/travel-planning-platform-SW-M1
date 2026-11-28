import { redirect } from "next/navigation";

// /dashboard/airline (the moderator's home after login) opens the flights list.
export default function AirlineDashboardHome() {
  redirect("/dashboard/airline/flights");
}
