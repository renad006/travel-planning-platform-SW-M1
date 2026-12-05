import { AnalyticsManager } from "@/features/admin-analytics/components/AnalyticsManager";

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Analytics</h1>
        <p className="text-sm text-brand-coffee">Bookings and revenue per provider for a selected period.</p>
      </div>
      <AnalyticsManager />
    </div>
  );
}