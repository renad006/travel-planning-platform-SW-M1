"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { adminHideContent, adminDeleteContent } from "@/features/admin/api.client";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EyeOff, Trash2 } from "lucide-react";

export function AdminModerationButtons({
  targetType,
  targetId,
  redirectOnDelete,
}: {
  targetType: "post" | "comment" | "review" | "itinerary";
  targetId: string;
  redirectOnDelete?: string; // e.g. "/blog"
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [showHide, setShowHide] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [processing, setProcessing] = useState(false);

  // Only render for admins
  if (loading || user?.role !== "admin") return null;

  const handleHide = async () => {
    setProcessing(true);
    try {
      await adminHideContent(targetType, targetId);
      setShowHide(false);
      router.refresh();
    } catch {
      alert(`Failed to hide ${targetType}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleDelete = async () => {
    setProcessing(true);
    try {
      await adminDeleteContent(targetType, targetId);
      setShowDelete(false);
      if (redirectOnDelete) {
        router.push(redirectOnDelete);
      } else {
        router.refresh();
      }
    } catch {
      alert(`Failed to delete ${targetType}`);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="inline-flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-1.5 shadow-sm">
      <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-destructive">
        Admin
      </span>
      <button
        onClick={() => setShowHide(true)}
        className="flex items-center gap-1 rounded bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-amber-600"
      >
        <EyeOff className="h-3 w-3" /> Hide
      </button>
      <button
        onClick={() => setShowDelete(true)}
        className="flex items-center gap-1 rounded bg-destructive px-2.5 py-1 text-xs font-semibold text-white transition hover:opacity-90"
      >
        <Trash2 className="h-3 w-3" /> Delete
      </button>

      <ConfirmDialog
        open={showHide}
        title={`Hide ${targetType}`}
        description={`Are you sure you want to hide this ${targetType}? It will no longer be visible to the public.`}
        confirmLabel="Hide"
        loading={processing}
        onConfirm={handleHide}
        onCancel={() => setShowHide(false)}
      />
      <ConfirmDialog
        open={showDelete}
        title={`Delete ${targetType}`}
        description={`Are you sure you want to permanently delete this ${targetType}? This cannot be undone.`}
        confirmLabel="Delete"
        loading={processing}
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </div>
  );
}