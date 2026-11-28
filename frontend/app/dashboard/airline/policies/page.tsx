import { loadMyAirline } from "@/features/flights/dashboard/load-my-airline";
import { BaggagePolicyForm } from "@/features/flights/dashboard/BaggagePolicyForm";
import { CancellationTiersForm } from "@/features/flights/dashboard/CancellationTiersForm";
import { Card, FormMessage } from "@/features/flights/dashboard/ui";

// Dynamic SSR: private, per-moderator data.
export const dynamic = "force-dynamic";

/** FLT-08 (baggage) + FLT-09 (cancellation tiers) */
export default async function AirlinePoliciesPage() {
  const mine = await loadMyAirline("/dashboard/airline/policies");
  if (!mine.ok) return <FormMessage errors={[mine.problem]} />;

  return (
    <div className="flex flex-col gap-6">
      <Card title="Extra baggage" description="What passengers pay for bags beyond the cabin's free allowance.">
        <BaggagePolicyForm airline={mine.airline} />
      </Card>
      <Card
        title="Cancellation tiers"
        description="Refund depends on how many days before departure a booking is cancelled. Each threshold can be used once."
      >
        <CancellationTiersForm airline={mine.airline} />
      </Card>
    </div>
  );
}
