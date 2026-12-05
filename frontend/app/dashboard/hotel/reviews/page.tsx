import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { DashboardShell } from "@/features/hotels/dashboard/DashboardShell";
import { loadMyHotel } from "@/features/hotels/dashboard/load-my-hotel";
import { PagedNav } from "@/features/hotels/dashboard/PagedNav";
import { surface } from "@/features/hotels/styles";
import { ReviewReplyBox } from "@/features/reviews/components/ReviewReplyBox";
import { StarDisplay } from "@/features/reviews/components/Stars";
import { authorOf, type HotelReviewsResponse } from "@/features/reviews/types";
import { serverGet } from "@/lib/api.server";

export const metadata: Metadata = { title: "Reviews | Hotel dashboard", robots: { index: false } };

const PATH = "/dashboard/hotel/reviews";

// Dynamic SSR: guest reviews of the moderator's hotel, where the hotel replies (HTL-26).
export default async function HotelDashboardReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const mine = await loadMyHotel(PATH);
  if ("problem" in mine) return <ErrorState message={mine.problem} />;
  const { avgRating, ratingCount, reviews } = await serverGet<HotelReviewsResponse>(
    `/api/hotels/${mine.hotel._id}/reviews?page=${page}`,
    { auth: false },
  );

  return (
    <DashboardShell hotel={mine.hotel} title="Reviews" description="What guests said after their stay.">
      <section aria-label="Guest reviews" className="flex flex-col gap-4">
        {avgRating !== null && (
          <p className={`flex items-center gap-4 p-6 ${surface}`}>
            <span className="text-5xl leading-none font-semibold text-brand-maroon tabular-nums">{avgRating.toFixed(1)}</span>
            <span className="text-lg font-medium">
              out of 5, from {ratingCount} {ratingCount === 1 ? "rating" : "ratings"}
            </span>
          </p>
        )}
        {reviews.items.length === 0 ? (
          <EmptyState title={reviews.total === 0 ? "No reviews yet" : "Nothing on this page"} />
        ) : (
          <ul className="flex flex-col gap-3">
            {reviews.items.map((review) => (
              <li key={review._id} className={`flex flex-col gap-2 p-5 ${surface}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StarDisplay value={review.rating} size={16} />
                    <span className="text-sm font-semibold">{authorOf(review)}</span>
                  </div>
                  {review.createdAt && (
                    <span className="text-sm text-brand-navy/80">
                      {new Date(review.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}
                    </span>
                  )}
                </div>
                {review.text && <p className="text-sm whitespace-pre-wrap">{review.text}</p>}
                {review.reply?.text && (
                  <div className="rounded-lg bg-brand-tan/25 p-3 text-sm">
                    <p className="font-semibold">Your reply</p>
                    <p className="mt-1 whitespace-pre-wrap">{review.reply.text}</p>
                  </div>
                )}
                {/* HTL-26: reply component (Member 5) */}
                <ReviewReplyBox reviewId={review._id} reply={review.reply} />
              </li>
            ))}
          </ul>
        )}
        <PagedNav page={reviews.page} limit={reviews.limit} total={reviews.total} path={PATH} />
      </section>
    </DashboardShell>
  );
}