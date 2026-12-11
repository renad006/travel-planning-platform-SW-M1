export type ReviewAuthor = { _id?: string; name?: string } | string | null;

export type Review = {
  _id: string;
  rating: number;
  text?: string;
  createdAt?: string;
  updatedAt?: string;
  userId?: ReviewAuthor;
  authorName?: string;
  reply?: { text: string; repliedAt?: string } | null;
};

export type Paginated<T> = { items: T[]; total: number; page: number; limit: number };

export type HotelReviewsResponse = {
  avgRating: number | null;
  ratingCount: number;
  reviews: Paginated<Review>;
};

export type ReviewInput = { rating: number; text: string };

/** Name shown for a review's author (HTL-24: "Deleted user" when the account is gone). */
export function authorOf(r: Review): string {
  if (r.authorName) return r.authorName;
  if (r.userId && typeof r.userId === "object" && r.userId.name) return r.userId.name;
  if (typeof r.userId === "string") return "Guest";
  return "Deleted user";
}

export function isMine(r: Review, myId?: string): boolean {
  if (!myId) return false;
  const id = typeof r.userId === "string" ? r.userId : r.userId?._id;
  return id === myId;
}