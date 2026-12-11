"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import ReportButton from "@/features/blog/components/ReportButton";
import { deleteReview, getHotelReviews, replyToReview, updateReview } from "../api.client";
import { authorOf, isMine, type HotelReviewsResponse } from "../types";
import { ReviewForm } from "./ReviewForm";
import { ReviewReplyForm } from "./ReviewReplyForm";
import { StarDisplay } from "./Stars";

export function HotelReviews({ hotelId }: { hotelId: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [data, setData] = useState<HotelReviewsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // HTL-26: only an admin or this hotel's own moderator may reply
  const canReply =
    !!user &&
    (user.role === "admin" ||
      (user.role === "hotel_moderator" &&
        user.assignedProviderType === "hotel" &&
        user.assignedProviderId === hotelId));

  useEffect(() => {
    let cancelled = false;
    getHotelReviews(hotelId, page)
      .then((d) => {
        if (cancelled) return;
        setData(d);
        setError(null);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e instanceof ApiError ? e.messages.join(", ") : "Could not load reviews.");
      });
    return () => {
      cancelled = true;
    };
  }, [hotelId, page, reloadKey]);

  function reload() {
    setReloadKey((k) => k + 1);
    router.refresh(); // the page header shows the hotel's average rating too
  }

  async function confirmDelete() {
    if (!deletingId || !data) return;
    setDeleteBusy(true);
    try {
      await deleteReview(deletingId);
      toast.success("Review deleted.");
      setDeletingId(null);
      if (data.reviews.items.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.messages[0] : "Could not delete the review.");
    } finally {
      setDeleteBusy(false);
    }
  }

  if (error && !data) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setError(null);
          reload();
        }}
      />
    );
  }
  if (!data) return <LoadingState label="Loading reviews..." />;

  const { avgRating, ratingCount, reviews } = data;

  return (
    <section aria-labelledby="reviews-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="reviews-title" className="text-xl font-semibold text-brand-navy">
          Guest reviews
        </h2>
        {avgRating === null ? (
          <span className="text-sm text-muted-foreground">No ratings yet</span>
        ) : (
          <span className="flex items-center gap-2">
            <StarDisplay value={avgRating} />
            <span className="font-semibold">{avgRating.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">
              ({ratingCount} {ratingCount === 1 ? "rating" : "ratings"})
            </span>
          </span>
        )}
      </div>

      {reviews.items.length === 0 ? (
        <EmptyState title="No reviews yet" description="Guests who stayed here can leave the first review." />
      ) : (
        <ul className="flex flex-col gap-3">
          {reviews.items.map((r) => (
            <li key={r._id} className="rounded-2xl border border-brand-tan bg-white p-5">
              {editingId === r._id ? (
                <ReviewForm
                  initial={{ rating: r.rating, text: r.text }}
                  submitLabel="Save changes"
                  onCancel={() => setEditingId(null)}
                  onSubmit={async (input) => {
                    await updateReview(r._id, input);
                    setEditingId(null);
                    toast.success("Review updated.");
                    reload();
                  }}
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StarDisplay value={r.rating} size={16} />
                      <span className="text-sm font-semibold">{authorOf(r)}</span>
                    </div>
                    {r.createdAt && (
                      <span className="text-xs text-muted-foreground">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  {r.text && <p className="mt-2 whitespace-pre-wrap text-sm">{r.text}</p>}

                  {replyingId === r._id ? (
                    <ReviewReplyForm
                      initial={r.reply?.text}
                      onCancel={() => setReplyingId(null)}
                      onSubmit={async (text) => {
                        await replyToReview(r._id, text);
                        setReplyingId(null);
                        toast.success("Reply saved.");
                        reload();
                      }}
                    />
                  ) : (
                    r.reply?.text && (
                      <div className="mt-3 rounded-lg bg-brand-tan/25 p-3 text-sm">
                        <p className="font-semibold">Reply from the hotel</p>
                        <p className="mt-1 whitespace-pre-wrap">{r.reply.text}</p>
                        {r.reply.repliedAt && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {new Date(r.reply.repliedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    )
                  )}

                  <div className="mt-3 flex items-center gap-4">
                    {isMine(r, user?._id) ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditingId(r._id)}
                          className="text-sm font-semibold text-brand-navy underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingId(r._id)}
                          className="text-sm font-semibold text-brand-maroon underline"
                        >
                          Delete
                        </button>
                      </>
                    ) : (
                      user && <ReportButton targetType="review" targetId={r._id} />
                    )}
                    {canReply && replyingId !== r._id && (
                      <button
                        type="button"
                        onClick={() => setReplyingId(r._id)}
                        className="text-sm font-semibold text-brand-navy underline"
                      >
                        {r.reply?.text ? "Edit reply" : "Reply"}
                      </button>
                    )}
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <Pagination page={reviews.page} limit={reviews.limit} total={reviews.total} onPageChange={setPage} />

      <ConfirmDialog
        open={deletingId !== null}
        title="Delete your review?"
        description="This cannot be undone. The hotel's average rating will be recalculated."
        confirmLabel="Delete"
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setDeletingId(null)}
      />
    </section>
  );
}

export default HotelReviews;