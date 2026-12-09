"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation"; // <--- ADDED
import { useAuth } from "@/lib/auth"; // <--- ADDED
import { submitReport } from "../api.client";
import { ApiError } from "@/lib/api";

export default function ReportButton({
  targetType,
  targetId,
}: {
  targetType: "post" | "comment" | "review" | "itinerary";
  targetId: string;
}) {
  const { user } = useAuth(); // <--- ADDED
  const router = useRouter(); // <--- ADDED
  const pathname = usePathname(); // <--- ADDED

  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleOpen = () => {
    if (!user) {
      router.push(`/login?returnTo=${encodeURIComponent(pathname)}`);
      return;
    }
    setIsOpen(true);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reason.trim()) return;

    setLoading(true);
    setError(null);

    try {
      await submitReport({ targetType, targetId, reason });
      setSuccess(true);
      setTimeout(() => {
        setIsOpen(false);
        setSuccess(false);
        setReason("");
      }, 2000);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.messages[0]);
      } else {
        setError("Failed to submit report.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button 
        onClick={handleOpen} // <--- CHANGED THIS
        className="text-brand-maroon text-sm font-semibold transition-all duration-200 hover:scale-105 hover:text-brand-navy"
      >
        Report
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-brand-navy/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-background border-2 border-brand-tan rounded-xl p-6 max-w-sm w-full shadow-2xl">
            
            {success ? (
              <div className="text-center py-8">
                <span className="text-4xl block mb-4">✅</span>
                <h3 className="text-xl font-bold text-brand-navy mb-2">Report Submitted</h3>
                <p className="text-brand-coffee">Thank you for helping keep our community safe.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <h3 className="text-xl font-bold text-brand-navy mb-2">Report Content</h3>
                <p className="text-brand-coffee text-sm mb-4">
                  Are you sure you want to report this {targetType}? Our moderators will review it.
                </p>

                {error && <div className="bg-brand-maroon/10 text-brand-maroon text-sm p-2 rounded mb-4">{error}</div>}

                <label className="block text-sm font-semibold text-brand-navy mb-2">Reason</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full border border-brand-steel/40 rounded-md p-2 focus:ring-2 focus:ring-brand-navy focus:border-transparent outline-none transition-all mb-4"
                  rows={3}
                  placeholder="Why are you reporting this?"
                  required
                />

                <div className="flex justify-end gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 rounded-lg border-2 border-brand-navy text-brand-navy font-bold hover:bg-brand-navy hover:text-background transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={loading || !reason.trim()}
                    className="border-2 border-brand-maroon text-brand-maroon px-4 py-2 rounded-lg font-bold hover:bg-brand-maroon hover:text-background transition-colors disabled:opacity-50"
                  >
                    {loading ? "Reporting..." : "Submit Report"}
                  </button>
                </div>
              </form>
            )}
            
          </div>
        </div>
      )}
    </>
  );
}