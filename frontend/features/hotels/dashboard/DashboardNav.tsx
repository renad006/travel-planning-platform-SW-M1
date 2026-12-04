"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard/hotel", label: "Profile" },
  { href: "/dashboard/hotel/rooms", label: "Rooms" },
  { href: "/dashboard/hotel/status", label: "Room status" },
  { href: "/dashboard/hotel/reservations", label: "Reservations" },
  { href: "/dashboard/hotel/reviews", label: "Reviews" },
];

export function DashboardNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Hotel dashboard" className="flex flex-wrap gap-1 border-t border-brand-tan/60 pt-3 lg:flex-col">
      {LINKS.map(({ href, label }) => {
        const active = href === "/dashboard/hotel" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition outline-none focus-visible:ring-3 focus-visible:ring-ring",
              active ? "bg-brand-maroon text-card" : "text-brand-navy hover:bg-brand-tan/30",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
