"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ImageUploader } from "@/components/ui/image-uploader";
import { api } from "@/lib/api";
import { formActions, redButton } from "../styles";
import { SaveErrors, useSave } from "./use-save";

const MAX_PHOTOS = 5;

/** Up to five JPG or PNG photos of at most 5 MB each (HTL-01, GEN-08). */
export function PhotoManager({ hotelId, photos }: { hotelId: string; photos: string[] }) {
  const { busy, errors, save } = useSave();
  const [file, setFile] = useState<File | null>(null);
  const [uploads, setUploads] = useState(0);
  const [removing, setRemoving] = useState<string | null>(null);

  async function upload() {
    if (!file) return;
    const body = new FormData();
    body.append("file", file);
    if (await save(() => api.post(`/api/hotels/${hotelId}/photos`, body), "Photo added.")) {
      setFile(null);
      setUploads(uploads + 1); // resets the uploader
    }
  }

  async function remove() {
    const filename = removing!.split("/").pop()!;
    await save(() => api.delete(`/api/hotels/${hotelId}/photos/${encodeURIComponent(filename)}`), "Photo removed.");
    setRemoving(null);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* one row of five equal tiles: the photos, then the tile that adds the next one */}
      <ul className="grid grid-cols-2 items-start gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {photos.map((photo, index) => (
          <li key={photo} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt={`Hotel photo ${index + 1}`} className="aspect-square w-full rounded-2xl object-cover" />
            {index === 0 && (
              <span className="absolute bottom-2 left-2 rounded-full bg-brand-navy px-3 py-1 text-sm font-semibold text-card">Cover</span>
            )}
            <button
              type="button"
              className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-brand-maroon text-card transition hover:bg-brand-navy focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-50"
              aria-label={`Remove photo ${index + 1}`}
              onClick={() => setRemoving(photo)}
              disabled={busy}
            >
              <X aria-hidden strokeWidth={3} className="size-4" />
            </button>
          </li>
        ))}
        {photos.length < MAX_PHOTOS && (
          <li>
            {/* the shared uploader, its preview box stretched to the size of a photo tile */}
            <ImageUploader
              key={uploads}
              onFileSelected={setFile}
              accept="image/png,image/jpeg"
              maxSizeMB={5}
              label="Choose photo"
              disabled={busy}
              className="flex flex-col items-center [&>div:first-child]:aspect-square [&>div:first-child]:h-auto [&>div:first-child]:w-full"
            />
          </li>
        )}
      </ul>
      {file && (
        <div className={formActions}>
          <Button size="lg" className={`h-11 px-7 ${redButton}`} onClick={upload} disabled={busy}>
            {busy ? "Uploading…" : "Upload photo"}
          </Button>
        </div>
      )}
      {photos.length >= MAX_PHOTOS && (
        <p className="text-sm text-brand-navy/80">You have {MAX_PHOTOS} photos, the maximum. Remove one to add another.</p>
      )}
      <SaveErrors errors={errors} />
      <ConfirmDialog
        open={removing !== null}
        title="Remove this photo?"
        description="It will no longer be shown on your hotel page. This cannot be undone."
        confirmLabel="Remove photo"
        loading={busy}
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      />
    </div>
  );
}
