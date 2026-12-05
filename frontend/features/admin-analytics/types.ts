export type AnalyticsProviderType = "flight" | "hotel";

export interface ProviderAnalytics {
  providerId: string;
  providerType: AnalyticsProviderType;
  providerName: string;
  bookingsCount: number;
  grossRevenue: number;
  refundedAmount: number;
  netRevenue: number;
}

export interface AnalyticsFilters {
  from: string; // yyyy-mm-dd or empty
  to: string; // yyyy-mm-dd or empty
}