"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/dashboard/airline/flights", label: "Flights" },
  { href: "/dashboard/airline/profile", label: "Airline profile" },
  { href: "/dashboard/airline/policies", label: "Policies" },
];

export function AirlineDashboardNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Airline dashboard" className="flex gap-1 overflow-x-auto border-b border-border">
      {LINKS.map((l) => {
        const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium ${
              active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
