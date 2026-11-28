import Link from "next/link";
import { loadMyAirline } from "@/features/flights/dashboard/load-my-airline";
import { FlightScheduleForm } from "@/features/flights/dashboard/FlightScheduleForm";
import { Card, FormMessage } from "@/features/flights/dashboard/ui";

export const dynamic = "force-dynamic";

/** FLT-02 + FLT-03: create a flight for my airline (times in each airport's local time). */
export default async function NewFlightPage() {
  const mine = await loadMyAirline("/dashboard/airline/flights/new");
  if (!mine.ok) return <FormMessage errors={[mine.problem]} />;

  return (
    <div className="flex flex-col gap-4">
      <Link href="/dashboard/airline/flights" className="text-sm font-medium text-primary hover:underline">
        ← Back to flights
      </Link>
      <Card
        title={`New flight for ${mine.airline.name}`}
        description="Enter each time in the local time of its airport. After creating the flight you will add its cabins."
      >
        <FlightScheduleForm mode="create" />
      </Card>
    </div>
  );
}
