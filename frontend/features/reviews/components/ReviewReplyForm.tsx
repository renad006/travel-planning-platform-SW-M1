"use client";

import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api";

const MAX = 1000;

/** HTL-26: reply box shown to the hotel's moderator under a review. */
export function ReviewReplyForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: string;
  onSubmit: (text: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [text, setText] = useState(initial ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError("Please write a reply.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(trimmed);
    } catch (err) {
      setError(err instanceof ApiError ? err.messages[0] : "Could not save the reply.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-3 flex flex-col gap-2 rounded-lg bg-brand-tan/25 p-3">
      <label htmlFor="review-reply" className="text-sm font-semibold text-brand-navy">
        Reply as the hotel
      </label>
      <textarea
        id="review-reply"
        value={text}
        maxLength={MAX}
        rows={3}
        onChange={(e) => setText(e.target.value)}
        className="rounded-lg border border-brand-coffee bg-white p-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-tan"
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {text.length}/{MAX}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-full border border-brand-coffee px-4 py-1.5 text-sm font-semibold text-brand-coffee disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-brand-navy px-4 py-1.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Saving..." : "Save reply"}
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-brand-maroon">
          {error}
        </p>
      )}
    </form>
  );
}