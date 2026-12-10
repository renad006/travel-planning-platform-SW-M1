import { Plane } from "lucide-react";
import Image from "next/image";

/** Photo header of the flight search page; the search bar overlaps its lower edge (same layout as hotels). */
export function FlightsHero({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="relative flex min-h-64 flex-col items-center justify-center gap-2 overflow-hidden rounded-3xl bg-brand-navy px-6 pt-6 pb-14 text-center text-card lg:min-h-72">
      <Image
        src="/flights-sky.jpg"
        alt=""
        fill
        preload
        sizes="(min-width: 80rem) 77rem, 100vw"
        className="object-cover"
      />
      {/* flat navy tint so the text stays readable on the photo */}
      <div className="absolute inset-0 bg-brand-navy/55" />
      <span className="relative flex size-12 items-center justify-center rounded-2xl bg-brand-tan text-brand-navy">
        <Plane aria-hidden strokeWidth={1.5} className="size-6" />
      </span>
      <h1 className="relative text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
      <p className="relative max-w-xl text-balance">{subtitle}</p>
    </header>
  );
}