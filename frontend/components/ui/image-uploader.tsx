"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  /** Called with the chosen file, or null when cleared. The parent uploads it. */
  onFileSelected: (file: File | null) => void;
  /** Image already saved on the server, shown until a new file is chosen. */
  currentUrl?: string;
  label?: string;
  accept?: string;
  /** Optional limit. No limit is applied unless the requirement states one. */
  maxSizeMB?: number;
  disabled?: boolean;
  className?: string;
};

export function ImageUploader({
  onFileSelected,
  currentUrl,
  label = "Choose image",
  accept = "image/png,image/jpeg,image/webp",
  maxSizeMB,
  disabled,
  className,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
  }, []);

  function reset() {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      reset();
      onFileSelected(null);
      return;
    }
    if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
      setError(`Image must be ${maxSizeMB} MB or smaller.`);
      reset();
      onFileSelected(null);
      return;
    }

    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = URL.createObjectURL(file);
    setPreview(objectUrl.current);
    onFileSelected(file);
  }

  function handleClear() {
    reset();
    setError(null);
    onFileSelected(null);
  }

  const shown = preview ?? currentUrl;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex h-40 w-40 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-brand-tan bg-brand-tan/10">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="Preview" className="h-full w-full object-cover" />
        ) : (
          <span className="px-3 text-center text-xs text-muted-foreground">
            No image
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
          id="image-uploader-input"
        />
        <label
          htmlFor="image-uploader-input"
          className={cn(
            "cursor-pointer rounded-full bg-brand-maroon px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90",
            disabled && "pointer-events-none opacity-50",
          )}
        >
          {label}
        </label>
        {preview && (
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            className="rounded-full border border-brand-tan px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-brand-tan/30"
          >
            Remove
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-brand-maroon">
          {error}
        </p>
      )}
    </div>
  );
}