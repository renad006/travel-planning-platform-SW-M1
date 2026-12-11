"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteItinerary } from "../api";
import { Trash2 } from "lucide-react";

export function DeleteItineraryButton({ id }: { id: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteItinerary(id);
      setIsOpen(false);
      router.refresh(); // Refresh the list from the server
    } catch (error) {
      console.error("Failed to delete", error);
      alert("Failed to delete itinerary.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="p-2 text-muted-foreground hover:text-destructive transition"
        title="Delete itinerary"
      >
        <Trash2 className="h-4 w-4" />
      </button>

      <ConfirmDialog
        open={isOpen}
        title="Delete Itinerary"
        description="Are you sure you want to delete this trip? This action cannot be undone."
        confirmLabel="Delete"
        loading={loading}
        onConfirm={handleDelete}
        onCancel={() => setIsOpen(false)}
      />
    </>
  );
}