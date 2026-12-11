import Link from "next/link";
import {
  BarChart3,
  Building2,
  Flag,
  ScrollText,
  Ticket,
  UserCog,
  Users,
} from "lucide-react";

const cardBase =
  "rounded-xl p-8 hover:shadow-xl transition-all hover:-translate-y-1 group border-2 border-transparent";
const tanCard = `${cardBase} bg-brand-tan hover:border-brand-navy`;
const maroonCard = `${cardBase} bg-brand-maroon hover:border-brand-tan`;

export default function AdminOverviewPage() {
  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-brand-navy mb-8">Admin Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Accounts - tan */}
        <Link href="/dashboard/admin/accounts" className={tanCard}>
          <div className="w-12 h-12 bg-brand-navy rounded-full flex items-center justify-center mb-4">
            <Users size={24} className="text-brand-tan" />
          </div>
          <h2 className="text-2xl font-bold text-brand-navy mb-2">Accounts</h2>
          <p className="text-brand-coffee">Search all accounts, suspend or reactivate users and moderators, and reset passwords.</p>
        </Link>

        {/* Create Moderator - maroon */}
        <Link href="/dashboard/admin/moderators" className={maroonCard}>
          <div className="w-12 h-12 bg-background rounded-full flex items-center justify-center mb-4">
            <UserCog size={24} className="text-brand-maroon" />
          </div>
          <h2 className="text-2xl font-bold text-background mb-2">Create Moderator</h2>
          <p className="text-brand-tan">Create a hotel or airline moderator linked to one provider, with a temporary password.</p>
        </Link>

        {/* Providers - maroon */}
        <Link href="/dashboard/admin/providers" className={maroonCard}>
          <div className="w-12 h-12 bg-background rounded-full flex items-center justify-center mb-4">
            <Building2 size={24} className="text-brand-maroon" />
          </div>
          <h2 className="text-2xl font-bold text-background mb-2">Providers</h2>
          <p className="text-brand-tan">Deactivate or reactivate hotels and airlines, or create a new one.</p>
        </Link>

        {/* All Bookings - tan */}
        <Link href="/dashboard/admin/bookings" className={tanCard}>
          <div className="w-12 h-12 bg-brand-navy rounded-full flex items-center justify-center mb-4">
            <Ticket size={24} className="text-brand-tan" />
          </div>
          <h2 className="text-2xl font-bold text-brand-navy mb-2">All Bookings</h2>
          <p className="text-brand-coffee">Read-only list of every flight and hotel booking, filtered by type, status and date.</p>
        </Link>

        {/* Analytics - maroon */}
        <Link href="/dashboard/admin/analytics" className={maroonCard}>
          <div className="w-12 h-12 bg-background rounded-full flex items-center justify-center mb-4">
            <BarChart3 size={24} className="text-brand-maroon" />
          </div>
          <h2 className="text-2xl font-bold text-background mb-2">Analytics</h2>
          <p className="text-brand-tan">Bookings and revenue per provider for a selected period.</p>
        </Link>

        {/* Moderation Reports - tan */}
        <Link href="/dashboard/admin/reports" className={tanCard}>
          <div className="w-12 h-12 bg-brand-navy rounded-full flex items-center justify-center mb-4">
            <Flag size={24} className="text-brand-tan" />
          </div>
          <h2 className="text-2xl font-bold text-brand-navy mb-2">Moderation Reports</h2>
          <p className="text-brand-coffee">Review reported content from users. Dismiss, hide, or delete inappropriate posts.</p>
        </Link>

        {/* Audit Logs - maroon */}
        <Link href="/dashboard/admin/audit-logs" className={maroonCard}>
          <div className="w-12 h-12 bg-background rounded-full flex items-center justify-center mb-4">
            <ScrollText size={24} className="text-brand-maroon" />
          </div>
          <h2 className="text-2xl font-bold text-background mb-2">Audit Logs</h2>
          <p className="text-brand-tan">View a chronological history of all moderation actions taken by administrators.</p>
        </Link>
      </div>
    </div>
  );
}