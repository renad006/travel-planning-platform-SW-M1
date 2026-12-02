import { api } from "@/lib/api";
import type {
  BookingType,
  CreatePaymentResponse,
  Payment,
  PayableBookingView,
  Refund,
} from "./types";

export const getPayableBooking = (type: BookingType, id: string) =>
  api.get<PayableBookingView>(`/api/${type}-bookings/${encodeURIComponent(id)}`);

/** PAY-02 */
export const acceptPolicies = (bookingType: BookingType, bookingId: string) =>
  api.post("/api/payments/policies/accept", { bookingType, bookingId });

/** PAY-01 */
export const createPayment = (bookingType: BookingType, bookingId: string) =>
  api.post<CreatePaymentResponse>("/api/payments", { bookingType, bookingId });

export const retryPayment = (paymentId: string) =>
  api.post<CreatePaymentResponse>(`/api/payments/${paymentId}/retry`);

export const getPayment = (id: string) => api.get<Payment>(`/api/payments/${id}`);

/** PAY-03 */
export const getRefund = (id: string) => api.get<Refund>(`/api/refunds/${id}`);