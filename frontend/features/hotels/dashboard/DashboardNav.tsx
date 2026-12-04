"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { outlineButton, redButton } from "../styles";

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
    <nav aria-label="Hotel dashboard" className="flex flex-wrap gap-2">
      {LINKS.map(({ href, label }) => {
        const active = href === "/dashboard/hotel" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-5", active ? redButton : outlineButton)}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
