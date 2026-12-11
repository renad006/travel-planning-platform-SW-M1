import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Travel Platform | Flights, hotels and itineraries",
  description: "Search flights, book hotels, build itineraries and read travel stories in one place.",
};

const sections = [
  { n: "01", title: "Flights", text: "Search routes by airport and date, compare airlines and book your seat.", href: "/flights", bar: "bg-brand-navy" },
  { n: "02", title: "Hotels", text: "Find rooms by city and dates, check availability, then reserve.", href: "/hotels", bar: "bg-brand-steel" },
  { n: "03", title: "Itineraries", text: "Plan your days around attractions and keep every trip in one list.", href: "/itineraries", bar: "bg-brand-coffee" },
  { n: "04", title: "Travel blog", text: "Read stories and tips from other travellers, or share your own.", href: "/blog", bar: "bg-brand-maroon" },
];

const steps = [
  { n: "1", title: "Search", text: "Pick where and when. Results come straight from the airlines and hotels on the platform." },
  { n: "2", title: "Book and pay", text: "Confirm your booking and pay securely online. Your confirmation is saved to your account." },
  { n: "3", title: "Stay informed", text: "Notifications tell you when something changes, and your bookings stay in one place." },
];

const destinations = [
  { code: "CAI", city: "Cairo", country: "Egypt" },
  { code: "DXB", city: "Dubai", country: "United Arab Emirates" },
  { code: "LHR", city: "London", country: "United Kingdom" },
  { code: "JFK", city: "New York", country: "United States" },
  { code: "CDG", city: "Paris", country: "France" },
  { code: "HND", city: "Tokyo", country: "Japan" },
  { code: "RUH", city: "Riyadh", country: "Saudi Arabia" },
  { code: "FRA", city: "Frankfurt", country: "Germany" },
];

const tones = ["bg-brand-navy", "bg-brand-steel", "bg-brand-coffee", "bg-brand-maroon"];

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-navy text-primary-foreground">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          viewBox="0 0 800 400"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <path d="M-20 340 C 180 60, 460 20, 820 190" stroke="#d5b893" strokeWidth="1.5" strokeDasharray="4 8" />
          <path d="M-20 390 C 240 150, 520 120, 820 300" stroke="#617891" strokeWidth="1.5" strokeDasharray="4 8" />
          <circle cx="180" cy="168" r="5" fill="#d5b893" />
          <circle cx="620" cy="108" r="5" fill="#d5b893" />
        </svg>

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-tan">
              Flights · Hotels · Itineraries
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Plan the whole trip <span className="text-brand-tan">in one place.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base text-primary-foreground/85 sm:text-lg">
              Book flights and hotels, build day-by-day itineraries and read stories from other travellers, all with one account.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/flights"
                className="rounded-full bg-brand-tan px-6 py-3 text-sm font-semibold text-brand-navy transition hover:bg-primary-foreground"
              >
                Search flights
              </Link>
              <Link
                href="/hotels"
                className="rounded-full border border-brand-tan px-6 py-3 text-sm font-semibold text-brand-tan transition hover:bg-brand-tan hover:text-brand-navy"
              >
                Find a hotel
              </Link>
            </div>
          </div>

          {/* Decorative boarding pass */}
          <div className="mx-auto w-full max-w-sm md:ml-auto" aria-hidden="true">
            <div className="relative rotate-2 overflow-hidden rounded-2xl bg-brand-tan text-brand-navy shadow-2xl">
              <div className="flex items-center justify-between px-6 pt-5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.25em]">Boarding pass</span>
                <span className="rounded-full bg-brand-maroon px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
                  Sample
                </span>
              </div>
              <div className="flex items-center justify-between px-6 py-6">
                <div>
                  <p className="text-4xl font-bold tracking-tight">CAI</p>
                  <p className="text-xs">Cairo</p>
                </div>
                <div className="mx-3 flex flex-1 items-center">
                  <span className="h-2 w-2 rounded-full bg-brand-navy" />
                  <span className="h-px flex-1 border-t border-dashed border-brand-navy/60" />
                  <span className="h-2 w-2 rounded-full bg-brand-navy" />
                </div>
                <div className="text-right">
                  <p className="text-4xl font-bold tracking-tight">DXB</p>
                  <p className="text-xs">Dubai</p>
                </div>
              </div>
              <div className="relative border-t border-dashed border-brand-navy/40">
                <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-brand-navy" />
                <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-brand-navy" />
                <div className="grid grid-cols-3 gap-2 px-6 py-5 text-xs">
                  <div>
                    <p className="uppercase tracking-wider text-brand-navy/70">Class</p>
                    <p className="mt-0.5 text-sm font-semibold">Economy</p>
                  </div>
                  <div>
                    <p className="uppercase tracking-wider text-brand-navy/70">Seat</p>
                    <p className="mt-0.5 text-sm font-semibold">14A</p>
                  </div>
                  <div>
                    <p className="uppercase tracking-wider text-brand-navy/70">Bags</p>
                    <p className="mt-0.5 text-sm font-semibold">1 x 23 kg</p>
                  </div>
                </div>
              </div>
              <div className="bg-brand-maroon py-2 text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-primary-foreground">
                Travel Platform
              </div>
            </div>
          </div>
        </div>
        <div className="relative h-1.5 bg-brand-maroon" />
      </section>

      {/* What you can do */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-maroon">What you can do</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Everything for the trip, in four places</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-background transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span className={`h-1.5 ${s.bar}`} />
              <div className="flex flex-1 flex-col p-5">
                <span className="text-sm font-bold text-brand-maroon">{s.n}</span>
                <h3 className="mt-2 text-lg font-bold text-foreground">{s.title}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{s.text}</p>
                <span className="mt-4 text-sm font-semibold text-brand-navy group-hover:text-brand-maroon">
                  Explore →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Destinations */}
      <section className="bg-brand-tan/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-maroon">Where to</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Start from our airports</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {destinations.map((d, i) => (
              <Link
                key={d.code}
                href="/flights"
                className={`${tones[i % tones.length]} group rounded-xl p-5 text-primary-foreground transition hover:-translate-y-1 hover:shadow-lg`}
              >
                <p className="text-3xl font-bold tracking-tight text-brand-tan">{d.code}</p>
                <p className="mt-3 text-sm font-semibold">{d.city}</p>
                <p className="text-xs text-primary-foreground/80">{d.country}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-maroon">How it works</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Three steps from idea to confirmation</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-maroon text-lg font-bold text-primary-foreground">
                {s.n}
              </span>
              <div>
                <h3 className="text-lg font-bold text-foreground">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Call to action */}
      <section className="bg-brand-maroon text-primary-foreground">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Ready for your next trip?</h2>
            <p className="mt-2 text-sm text-primary-foreground/85">Create a free account to book, save itineraries and get notified.</p>
          </div>
          <Link
            href="/register"
            className="rounded-full bg-brand-tan px-7 py-3 text-sm font-semibold text-brand-navy transition hover:bg-primary-foreground"
          >
            Create your account
          </Link>
        </div>
      </section>
    </div>
  );
}