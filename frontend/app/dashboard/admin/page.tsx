import Link from "next/link";
import { Flag, ScrollText } from "lucide-react";

export default function AdminOverviewPage() {
  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-brand-navy mb-8">Admin Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Reports Card - Tan Background */}
        <Link 
          href="/dashboard/admin/reports" 
          className="bg-brand-tan rounded-xl p-8 hover:shadow-xl transition-all hover:-translate-y-1 group border-2 border-transparent hover:border-brand-navy"
        >
          <div className="w-12 h-12 bg-brand-navy rounded-full flex items-center justify-center mb-4">
            <Flag size={24} className="text-brand-tan" />
          </div>
          <h2 className="text-2xl font-bold text-brand-navy mb-2">Moderation Reports</h2>
          <p className="text-brand-coffee">Review reported content from users. Dismiss, hide, or delete inappropriate posts.</p>
        </Link>

        {/* Audit Logs Card - Maroon Background */}
        <Link 
          href="/dashboard/admin/audit-logs" 
          className="bg-brand-maroon rounded-xl p-8 hover:shadow-xl transition-all hover:-translate-y-1 group border-2 border-transparent hover:border-brand-tan"
        >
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