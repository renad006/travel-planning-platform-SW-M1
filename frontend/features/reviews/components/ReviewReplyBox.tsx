"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { replyToReview } from "../api.client";
import { ReviewReplyForm } from "./ReviewReplyForm";

/** HTL-26: Reply / Edit reply button for the hotel dashboard's review list (server page). */
export function ReviewReplyBox({
  reviewId,
  reply,
}: {
  reviewId: string;
  reply?: { text: string } | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);

  if (open) {
    return (
      <ReviewReplyForm
        initial={reply?.text}
        onCancel={() => setOpen(false)}
        onSubmit={async (text) => {
          await replyToReview(reviewId, text);
          setOpen(false);
          toast.success("Reply saved.");
          router.refresh();
        }}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="self-start text-sm font-semibold text-brand-navy underline"
    >
      {reply?.text ? "Edit reply" : "Reply"}
    </button>
  );
}