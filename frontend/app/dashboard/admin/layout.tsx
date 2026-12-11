import Link from "next/link";
import {
  BarChart3,
  Building2,
  Ticket,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

// Custom inline SVG icons
const DashboardIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-tan group-hover:text-brand-navy transition-colors">
    <rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>
  </svg>
);

const FlagIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-tan group-hover:text-brand-navy transition-colors">
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>
  </svg>
);

const LogIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-tan group-hover:text-brand-navy transition-colors">
    <path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>
  </svg>
);

const iconClass = "text-brand-tan group-hover:text-brand-navy transition-colors";

function lucide(Icon: LucideIcon) {
  return function NavIcon() {
    return <Icon size={20} className={iconClass} />;
  };
}

const NAV_ITEMS: { href: string; label: string; Icon: () => React.ReactElement }[] = [
  { href: "/dashboard/admin", label: "Overview", Icon: DashboardIcon },
  { href: "/dashboard/admin/accounts", label: "Accounts", Icon: lucide(Users) },
  { href: "/dashboard/admin/moderators", label: "Moderators", Icon: lucide(UserCog) },
  { href: "/dashboard/admin/providers", label: "Providers", Icon: lucide(Building2) },
  { href: "/dashboard/admin/bookings", label: "Bookings", Icon: lucide(Ticket) },
  { href: "/dashboard/admin/analytics", label: "Analytics", Icon: lucide(BarChart3) },
  { href: "/dashboard/admin/reports", label: "Reports", Icon: FlagIcon },
  { href: "/dashboard/admin/audit-logs", label: "Audit Logs", Icon: LogIcon },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 bg-brand-navy text-background flex flex-col pt-8 shadow-xl z-10 relative">
        <div className="px-6 mb-8">
          <h2 className="text-2xl font-bold text-brand-tan">Admin Panel</h2>
        </div>
        <nav className="flex-1 flex flex-col gap-2 px-4">
          {NAV_ITEMS.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-brand-tan hover:text-brand-navy transition-all font-semibold group text-background"
            >
              <Icon />
              {label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}