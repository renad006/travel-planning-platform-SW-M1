import { Plane } from "lucide-react";

const PLANE =
  "M0 -25 L3 -21 L5 -5 L23 7 L23 11 L5 6 L4 20 L10 25 L10 28 L0 25 L-10 28 L-10 25 L-4 20 L-5 6 L-23 11 L-23 7 L-5 -5 L-3 -21 Z";

/** Header of the flight search page; the search bar overlaps its lower edge (same layout as hotels). */
export function FlightsHero({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="relative flex min-h-64 flex-col items-center justify-center gap-2 overflow-hidden rounded-3xl bg-linear-to-br from-brand-navy via-brand-navy to-brand-steel/70 px-6 pt-6 pb-14 text-center text-card lg:min-h-72">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
        viewBox="0 0 1200 300"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          d="M -20 230 C 200 120, 380 260, 600 150 S 1000 60, 1220 130"
          className="stroke-brand-tan"
          strokeWidth="2"
          strokeDasharray="3 10"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M -20 70 C 220 15, 420 120, 640 60 S 1000 200, 1220 90"
          className="stroke-brand-steel"
          strokeWidth="2"
          strokeDasharray="3 10"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="600" cy="150" r="5" className="fill-brand-navy stroke-brand-tan" strokeWidth="2" />
        <g transform="translate(250 178) rotate(22) scale(1.1)">
          <path d={PLANE} className="fill-brand-tan" opacity="0.75" />
        </g>
        <g transform="translate(960 112) rotate(-20) scale(0.9)">
          <path d={PLANE} className="fill-brand-steel" opacity="0.9" />
        </g>
        <g transform="translate(110 60) rotate(40) scale(0.5)">
          <path d={PLANE} className="fill-brand-tan" opacity="0.6" />
        </g>
      </svg>
      <span className="relative flex size-12 items-center justify-center rounded-2xl bg-brand-tan text-brand-navy">
        <Plane aria-hidden strokeWidth={1.5} className="size-6" />
      </span>
      <h1 className="relative text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
      <p className="relative max-w-xl text-balance">{subtitle}</p>
    </header>
  );
}