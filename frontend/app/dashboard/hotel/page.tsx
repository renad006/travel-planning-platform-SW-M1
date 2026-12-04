import type { Metadata } from "next";
import { ErrorState } from "@/components/ui/error-state";
import { DashboardShell } from "@/features/hotels/dashboard/DashboardShell";
import { HotelProfileForm } from "@/features/hotels/dashboard/HotelProfileForm";
import { loadMyHotel } from "@/features/hotels/dashboard/load-my-hotel";
import { PhotoManager } from "@/features/hotels/dashboard/PhotoManager";
import { TiersForm } from "@/features/hotels/dashboard/TiersForm";
import { sectionHeading, surface } from "@/features/hotels/styles";
import type { City } from "@/features/hotels/types";
import { serverGet } from "@/lib/api.server";

export const metadata: Metadata = { title: "Hotel dashboard | Travel Platform", robots: { index: false } };

const section = `flex flex-col gap-4 p-6 ${surface}`;

// Dynamic SSR: private, per-moderator data (HTL-01, HTL-09, HTL-10, GEN-08).
export default async function HotelDashboardPage() {
  const mine = await loadMyHotel("/dashboard/hotel");
  if ("problem" in mine) return <ErrorState message={mine.problem} />;

  return (
    <DashboardShell hotelName={mine.hotel.name}>
      <section className={section}>
        <h2 className={sectionHeading}>Profile</h2>
        <HotelProfileForm hotel={mine.hotel} cities={await serverGet<City[]>("/api/cities", { auth: false })} />
      </section>
      <section className={section}>
        <h2 className={sectionHeading}>Photos</h2>
        <PhotoManager hotelId={mine.hotel._id} photos={mine.hotel.photos} />
      </section>
      <section className={section}>
        <h2 className={sectionHeading}>Cancellation policy</h2>
        <TiersForm hotelId={mine.hotel._id} tiers={mine.hotel.cancellationTiers} />
      </section>
    </DashboardShell>
  );
}
