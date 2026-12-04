import { PageTitle } from "../components/PageTitle";
import { DashboardNav } from "./DashboardNav";

/** Title and tabs shared by the moderator's pages. */
export function DashboardShell({ hotelName, children }: { hotelName: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-12 sm:px-6">
      <PageTitle title={hotelName} subtitle="Your hotel dashboard." />
      <DashboardNav />
      {children}
    </main>
  );
}
