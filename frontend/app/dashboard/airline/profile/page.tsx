import { loadMyAirline } from "@/features/flights/dashboard/load-my-airline";
import { AirlineLogoUploader } from "@/features/flights/dashboard/AirlineLogoUploader";
import { AirlineProfileForm } from "@/features/flights/dashboard/AirlineProfileForm";
import { Card, FormMessage } from "@/features/flights/dashboard/ui";

// Dynamic SSR: private, per-moderator data.
export const dynamic = "force-dynamic";

/** FLT-01 (moderator side) + GEN-08 */
export default async function AirlineProfilePage() {
  const mine = await loadMyAirline("/dashboard/airline/profile");
  if (!mine.ok) return <FormMessage errors={[mine.problem]} />;

  return (
    <div className="flex flex-col gap-6">
      <Card title="Airline profile" description="Your airline's name and code as shown to travellers.">
        <AirlineProfileForm airline={mine.airline} />
      </Card>
      <Card title="Logo" description="Shown next to your flights in search results.">
        <AirlineLogoUploader airline={mine.airline} />
      </Card>
    </div>
  );
}
