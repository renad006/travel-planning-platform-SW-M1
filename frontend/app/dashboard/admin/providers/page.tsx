import Link from "next/link";
import ProvidersManager from "@/features/admin-providers/components/ProvidersManager";

export default function AdminProvidersPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-brand-navy">Providers</h1>
        <Link
          href="/dashboard/admin/providers/new"
          className="rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-background"
        >
          Create airline or hotel
        </Link>
      </div>
      <ProvidersManager />
    </div>
  );
}