"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { flightsApi } from "../api";
import { AirlineLogo } from "../components/AirlineLogo";
import type { Airline } from "../types";
import { FormMessage, errorMessages } from "./ui";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png"];

/**
 * FLT-01 + GEN-08: one logo per airline, JPG/PNG, max 5 MB. A new upload replaces the old one.
 * TODO: replace the plain file input with Member 1's <ImageUploader/> once it is merged.
 */
export function AirlineLogoUploader({ airline }: { airline: Airline }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  function choose(f: File | null) {
    setSuccess(null);
    setErrors(null);
    setFile(null);
    if (!f) return;
    // frontend checks are extra; the backend checks the type, size and the file's real content
    if (!TYPES.includes(f.type)) return setErrors(["Only JPG or PNG images are allowed."]);
    if (f.size > MAX_BYTES) return setErrors(["The logo must be 5 MB or smaller."]);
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
      if (input.current) input.current.value = "";
      router.refresh();
    } catch (e) {
      setErrors(errorMessages(e));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <AirlineLogo airline={airline} size={72} />
        <p className="text-sm text-muted-foreground">
          {airline.logoUrl ? "Current logo. Uploading a new one replaces it." : "No logo yet."}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png"
          className="text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-medium"
          onChange={(e) => choose(e.target.files?.[0] ?? null)}
        />
        <Button type="button" onClick={upload} disabled={!file || uploading}>
          {uploading ? "Uploading…" : "Upload logo"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">JPG or PNG, up to 5 MB.</p>
      <FormMessage errors={errors} success={success} />
    </div>
  );
}
