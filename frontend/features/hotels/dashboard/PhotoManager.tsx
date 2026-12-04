"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ImageUploader } from "@/components/ui/image-uploader";
import { api } from "@/lib/api";
import { outlineButton, redButton } from "../styles";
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
      {photos.length === 0 ? (
        <p className="text-sm text-brand-navy/70">No photos yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {photos.map((photo, index) => (
            <li key={photo} className="flex flex-col gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt={`Hotel photo ${index + 1}`} className="aspect-square w-full rounded-xl object-cover" />
              <Button
                size="lg"
                className={outlineButton}
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => setRemoving(photo)}
                disabled={busy}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
      {photos.length < MAX_PHOTOS ? (
        <div className="flex flex-col items-start gap-3">
          <ImageUploader
            key={uploads}
            onFileSelected={setFile}
            accept="image/png,image/jpeg"
            maxSizeMB={5}
            label="Choose photo"
            disabled={busy}
          />
          {file && (
            <Button size="lg" className={`h-11 px-7 ${redButton}`} onClick={upload} disabled={busy}>
              {busy ? "Uploading…" : "Upload photo"}
            </Button>
          )}
        </div>
      ) : (
        <p className="text-sm text-brand-navy/70">You have {MAX_PHOTOS} photos, the maximum. Remove one to add another.</p>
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
