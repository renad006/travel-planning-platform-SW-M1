"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";
import { flightsApi } from "../api";
import type { Airline } from "../types";
import { FormMessage, errorMessages } from "./ui";

const TYPES = ["image/jpeg", "image/png"];

/**
 * FLT-01 + GEN-08: one logo per airline, JPG/PNG, max 5 MB. A new upload replaces the old one.
 * Uses Member 1's shared ImageUploader (preview + size check); this component does the upload.
 */
export function AirlineLogoUploader({ airline }: { airline: Airline }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  // remounts the uploader after a successful upload, so its preview resets to the saved logo
  const [uploaderKey, setUploaderKey] = useState(0);

  function onFileSelected(f: File | null) {
    setSuccess(null);
    setErrors(null);
    // the shared uploader accepts any image; GEN-08 allows only JPG and PNG
    if (f && !TYPES.includes(f.type)) {
      setFile(null);
      setErrors(["Only JPG or PNG images are allowed."]);
      return;
    }
    setFile(f);
  }

  async function upload() {
    if (!file) return;
    setUploading(true);
    setErrors(null);
    try {
      await flightsApi.uploadLogo(airline._id, file);
      setSuccess(airline.logoUrl ? "Logo replaced." : "Logo uploaded.");
      setFile(null);
      setUploaderKey((k) => k + 1);
      router.refresh();
    } catch (e) {
      setErrors(errorMessages(e)); // the backend also checks the type, size and real file content
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ImageUploader
        key={uploaderKey}
        onFileSelected={onFileSelected}
        currentUrl={airline.logoUrl}
        label={airline.logoUrl ? "Choose a new logo" : "Choose logo"}
        accept="image/jpeg,image/png"
        maxSizeMB={5}
        disabled={uploading}
      />
      <p className="text-xs text-muted-foreground">JPG or PNG, up to 5 MB. Uploading a new logo replaces the current one.</p>
      <Button type="button" className="self-start" onClick={upload} disabled={!file || uploading}>
        {uploading ? "Uploading..." : "Upload logo"}
      </Button>
      <FormMessage errors={errors} success={success} />
    </div>
  );
}
