export type BookingType = "flight" | "hotel";

export type PaymentStatus =
  | "pending"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "partially_refunded"
  | "refunded";

export type RefundStatus = "pending" | "refunded" | "failed";

export type CancellationTier = {
  daysBeforeDeparture: number;
  refundPercentage: number;
};

export type BookingPolicies = {
  cancellationTiers?: CancellationTier[];
  [key: string]: unknown;
};

export type PayableBookingView = {
  _id: string;
  reference?: string;
  status: string;
  totalPrice: number;
  currency?: string;
  holdExpiresAt?: string;
  policiesAcceptedAt?: string;
  policies?: BookingPolicies;
  policiesSnapshot?: BookingPolicies;
};

export type CreatePaymentResponse = {
  paymentId: string;
  clientSecret: string;
};

export type Payment = {
  _id: string;
  bookingType: BookingType;
  bookingId: string;
  amount: number;
  refundedAmount?: number;
  currency?: string;
  status: PaymentStatus;
  failureReason?: string;
  refundId?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type Refund = {
  _id: string;
  paymentId?: string;
  amount: number;
  percent?: number;
  refundPercentage?: number;
  currency?: string;
  status: RefundStatus;
  reason?: string;
  createdAt?: string;
};