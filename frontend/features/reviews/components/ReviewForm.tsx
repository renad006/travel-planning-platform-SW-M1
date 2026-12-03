"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api";
import type { ReviewInput } from "../types";
import { StarInput } from "./Stars";

const MAX = 1000;

export function ReviewForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: { rating: number; text?: string };
  submitLabel: string;
  onSubmit: (input: ReviewInput) => Promise<void>;
  onCancel?: () => void;
}) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [text, setText] = useState(initial?.text ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError("Please choose a rating from 1 to 5.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit({ rating, text: text.trim() });
    } catch (err) {
      setError(err instanceof ApiError ? err.messages.join(", ") : "Could not save the review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <StarInput value={rating} onChange={setRating} />
      <div>
        <label htmlFor="review-text" className="mb-1 block text-sm font-semibold text-brand-navy">
          Your review (optional)
        </label>
        <textarea
          id="review-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX}
          rows={4}
          placeholder="Tell others about your stay"
          className="w-full rounded-lg border border-brand-steel/40 p-2 outline-none focus:ring-2 focus:ring-brand-navy"
        />
        <p className="mt-1 text-right text-xs text-muted-foreground">
          {text.length}/{MAX}
        </p>
      </div>
      {error && (
        <p role="alert" className="rounded bg-brand-maroon/10 p-2 text-sm text-brand-maroon">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-full border border-brand-tan px-5 py-2 text-sm font-semibold disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-brand-maroon px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}