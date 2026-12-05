import { api } from "@/lib/api";
import type { HotelReviewsResponse, Review, ReviewInput } from "./types";

export const getHotelReviews = (hotelId: string, page = 1, limit = 10) =>
  api.get<HotelReviewsResponse>(`/api/hotels/${encodeURIComponent(hotelId)}/reviews`, {
    params: { page, limit },
  });

export const createReview = (bookingId: string, body: { rating: number; text?: string }) =>
  api.post<Review>(`/api/hotel-bookings/${encodeURIComponent(bookingId)}/review`, body);

export const updateReview = (id: string, body: ReviewInput) =>
  api.patch<Review>(`/api/reviews/${encodeURIComponent(id)}`, body);

export const deleteReview = (id: string) =>
  api.delete<void>(`/api/reviews/${encodeURIComponent(id)}`);

/** HTL-26 (bonus): the hotel's own moderator (or an admin) replies to a review. A second reply overwrites the first. */
export const replyToReview = (id: string, text: string) =>
  api.post<Review>(`/api/reviews/${encodeURIComponent(id)}/reply`, { text });