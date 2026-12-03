"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function VerifyEmailBanner() {
  const { user } = useAuth();
  const [sending, setSending] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Accounts without the field were created before ACC-02 and count as verified
  if (!user || user.emailVerified !== false) return null;

  async function resend() {
    setSending(true);
    setInfo(null);
    setError(null);
    try {
      const res = await api.post<{ message: string }>(
        "/api/auth/resend-verification",
      );
      setInfo(res.message);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.messages.join(" ")
          : "Could not send the email. Try again.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div role="status" className="bg-brand-tan text-brand-navy">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm sm:px-6">
        <p className="font-medium">
          Verify your email to start booking. We sent a link to{" "}
          <span className="font-bold">{user.email}</span>.
        </p>
        <div className="flex items-center gap-3">
          {info && <span className="font-semibold">{info}</span>}
          {error && (
            <span className="font-semibold text-brand-maroon">{error}</span>
          )}
          <button
            type="button"
            onClick={resend}
            disabled={sending}
            className="rounded-full bg-brand-navy px-4 py-1.5 text-xs font-semibold text-primary-foreground transition hover:brightness-125 disabled:opacity-60"
          >
            {sending ? "Sending..." : "Resend email"}
          </button>
        </div>
      </div>
    </div>
  );
}