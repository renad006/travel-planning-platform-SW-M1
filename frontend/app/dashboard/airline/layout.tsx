import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AirlineDashboardNav } from "@/features/flights/dashboard/AirlineDashboardNav";

export const metadata: Metadata = {
  title: "Airline dashboard",
  robots: { index: false }, // private page
};

/** Airline moderator dashboard (protected by proxy.ts for /dashboard/airline; backend checks ownership). */
export default function AirlineDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-bold text-foreground">Airline dashboard</h1>
      <AirlineDashboardNav />
      {children}
    </main>
  );
}
