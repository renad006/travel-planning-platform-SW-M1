"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { createReview, deleteReview, getMyReview, updateReview } from "../api.client";
import type { Review } from "../types";
import { ReviewForm } from "./ReviewForm";
import { StarDisplay } from "./Stars";

const card = "rounded-2xl border border-brand-tan bg-white p-6 shadow-sm";

// "Write review" for a Completed reservation (HTL-23): create, then edit or delete.
export function WriteReview({ bookingId }: { bookingId: string }) {
  const toast = useToast();
  const [review, setReview] = useState<Review | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // after a reload, show the review that already exists instead of an empty form
  useEffect(() => {
    getMyReview(bookingId).then(setReview).finally(() => setLoaded(true));
  }, [bookingId]);

  async function remove() {
    if (!review) return;
    setDeleting(true);
    try {
      await deleteReview(review._id);
      setReview(null);
      setConfirmDelete(false);
      toast.success("Review deleted.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.messages[0] : "Could not delete the review.");
    } finally {
      setDeleting(false);
    }
  }

  if (!loaded) return null;

  if (!review) {
    return (
      <section className={card}>
        <h2 className="mb-3 text-lg font-semibold text-brand-navy">Rate your stay</h2>
        <ReviewForm
          submitLabel="Submit review"
          onSubmit={async ({ rating, text }) => {
            const created = await createReview(bookingId, {
              rating,
              text: text ? text : undefined,
            });
            setReview(created);
            toast.success("Thank you for your review.");
          }}
        />
      </section>
    );
  }

  return (
    <section className={card}>
      <h2 className="mb-3 text-lg font-semibold text-brand-navy">Your review</h2>
      {editing ? (
        <ReviewForm
          initial={{ rating: review.rating, text: review.text }}
          submitLabel="Save changes"
          onCancel={() => setEditing(false)}
          onSubmit={async (input) => {
            const updated = await updateReview(review._id, input);
            setReview({ ...review, ...updated, rating: input.rating, text: input.text });
            setEditing(false);
            toast.success("Review updated.");
          }}
        />
      ) : (
        <>
          <StarDisplay value={review.rating} />
          {review.text && <p className="mt-2 whitespace-pre-wrap text-sm">{review.text}</p>}
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-full border border-brand-tan px-5 py-2 text-sm font-semibold"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-full border border-brand-maroon px-5 py-2 text-sm font-semibold text-brand-maroon"
            >
              Delete
            </button>
          </div>
        </>
      )}
      <ConfirmDialog
        open={confirmDelete}
        title="Delete your review?"
        description="This cannot be undone. The hotel's average rating will be recalculated."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </section>
  );
}

export default WriteReview;