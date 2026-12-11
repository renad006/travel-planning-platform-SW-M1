import { Hotel as HotelIcon } from "lucide-react";
import { cityName, countryName } from "../format";
import { surface } from "../styles";
import type { Hotel } from "../types";
import { DashboardNav } from "./DashboardNav";

/** Side panel with the hotel and its tabs, next to the page's own title and content. */
export function DashboardShell({
  hotel,
  title,
  description,
  back,
  badge,
  children,
}: {
  hotel: Hotel;
  title: string;
  description: string;
  /** Shown above the title, for pages reached from a list. */
  back?: React.ReactNode;
  /** Shown beside the title. */
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [cover] = hotel.photos;
  return (
    <main className="mx-auto grid w-full max-w-7xl items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 lg:py-8">
      <aside className={`flex min-w-0 flex-col gap-4 p-4 lg:sticky lg:top-24 ${surface}`}>
        <div className="flex items-center gap-3 lg:flex-col lg:items-stretch">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="size-14 shrink-0 rounded-2xl object-cover lg:aspect-[4/3] lg:size-auto lg:w-full" />
          ) : (
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-maroon text-card">
              <HotelIcon aria-hidden strokeWidth={1.5} className="size-7" />
            </span>
          )}
          <div className="min-w-0">
            <p className="font-semibold text-balance">{hotel.name}</p>
            <p className="text-sm text-brand-navy/80">
              {cityName(hotel.cityId)}, {countryName(hotel.countryCode)}
            </p>
          </div>
        </div>
        <DashboardNav />
      </aside>
      <div className="flex min-w-0 flex-col gap-6">
        <header className="flex flex-col items-start border-b border-brand-tan pb-5">
          {back && <div className="mb-4">{back}</div>}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
            {badge}
          </div>
          <p className="mt-2 max-w-prose text-brand-navy/80">{description}</p>
        </header>
        {children}
      </div>
    </main>
  );
}
