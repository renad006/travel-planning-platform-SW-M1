import type { Metadata } from "next";
import { ErrorState } from "@/components/ui/error-state";
import { DashboardShell } from "@/features/hotels/dashboard/DashboardShell";
import { HotelProfileForm } from "@/features/hotels/dashboard/HotelProfileForm";
import { loadMyHotel } from "@/features/hotels/dashboard/load-my-hotel";
import { Panel } from "@/features/hotels/dashboard/Panel";
import { PhotoManager } from "@/features/hotels/dashboard/PhotoManager";
import { TiersForm } from "@/features/hotels/dashboard/TiersForm";
import type { City } from "@/features/hotels/types";
import { serverGet } from "@/lib/api.server";

export const metadata: Metadata = { title: "Hotel dashboard | Travel Platform", robots: { index: false } };

// Dynamic SSR: private, per-moderator data (HTL-01, HTL-09, HTL-10, GEN-08).
export default async function HotelDashboardPage() {
  const mine = await loadMyHotel("/dashboard/hotel");
  if ("problem" in mine) return <ErrorState message={mine.problem} />;

  return (
    <DashboardShell hotel={mine.hotel} title="Profile" description="What guests see on your hotel page.">
      <Panel title="Photos" hint="Up to five, JPG or PNG, 5 MB each. The first one is your cover.">
        <PhotoManager hotelId={mine.hotel._id} photos={mine.hotel.photos} />
      </Panel>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel title="Hotel details">
          <HotelProfileForm hotel={mine.hotel} cities={await serverGet<City[]>("/api/cities", { auth: false })} />
        </Panel>
        <Panel title="Cancellation policy" hint="How much a guest gets back, by how early they cancel.">
          <TiersForm hotelId={mine.hotel._id} tiers={mine.hotel.cancellationTiers} />
        </Panel>
      </div>
    </DashboardShell>
  );
}
