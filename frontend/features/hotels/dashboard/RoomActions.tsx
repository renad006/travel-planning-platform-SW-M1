"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { formActions, outlineButton } from "../styles";
import type { Room } from "../types";
import { RangeForm } from "./RangeForm";
import { SaveErrors, useSave } from "./use-save";

type Pending = { kind: "deactivate" } | { kind: "delete" } | { kind: "block"; startDate: string; endDate: string };

function wording(pending: Pending | null) {
  if (pending?.kind === "deactivate")
    return {
      title: "Deactivate this room?",
      text: "Guests will no longer find or book it. It cannot be reactivated.",
      confirm: "Deactivate",
    };
  if (pending?.kind === "delete")
    return {
      title: "Delete this room?",
      text: "The room and its dates are removed for good. Only rooms never reserved can be deleted.",
      confirm: "Delete room",
    };
  return {
    title: "Block these dates?",
    text: pending
      ? `The room cannot be booked from ${formatDate(pending.startDate)} until ${formatDate(pending.endDate)}. A block cannot be removed.`
      : "",
    confirm: "Block dates",
  };
}

/** Block dates, deactivate or delete a room, each after a confirmation (HTL-06, GEN-03). */
export function RoomActions({ hotelId, room, today }: { hotelId: string; room: Room; today: string }) {
  const router = useRouter();
  const { busy, errors, save } = useSave();
  const [pending, setPending] = useState<Pending | null>(null);
  const path = `/api/hotels/${hotelId}/rooms/${room._id}`;
  const dialog = wording(pending);

  async function confirm() {
    if (!pending) return;
    if (pending.kind === "block") {
      const { startDate, endDate } = pending;
      await save(() => api.post(`${path}/blocks`, { startDate, endDate }), "Dates blocked.");
    } else if (pending.kind === "deactivate") {
      await save(() => api.patch(`${path}/deactivate`), "Room deactivated.");
    } else {
      await save(() => api.delete(path), "Room deleted.", () => router.replace("/dashboard/hotel/rooms"));
    }
    setPending(null);
  }

  return (
    <div className="flex flex-col gap-4">
      {room.isActive && (
        <>
          <p className="text-sm font-semibold">Block dates</p>
          <RangeForm
            id="block"
            min={today}
            label="Block dates"
            quiet
            busy={busy}
            onSubmit={(startDate, endDate) => setPending({ kind: "block", startDate, endDate })}
          />
        </>
      )}
      {/* a deactivated room has nothing above these, so no divider */}
      <div className={room.isActive ? formActions : "flex justify-end"}>
        {room.isActive && (
          <Button size="lg" className={`h-11 px-5 ${outlineButton}`} onClick={() => setPending({ kind: "deactivate" })}>
            Deactivate room
          </Button>
        )}
        <Button size="lg" className={`h-11 px-5 ${outlineButton}`} onClick={() => setPending({ kind: "delete" })}>
          Delete room
        </Button>
      </div>
      <SaveErrors errors={errors} />
      <ConfirmDialog
        open={pending !== null}
        title={dialog.title}
        description={dialog.text}
        confirmLabel={dialog.confirm}
        loading={busy}
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}
