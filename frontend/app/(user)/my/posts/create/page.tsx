"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import Link from "next/link";
import { uploadPostImage } from "@/features/blog/api.client";

export default function CreatePostPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"Draft" | "Published">("Draft");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  
  // Changed to support multiple files
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddTag = () => {
    const newTag = tagInput.trim().toLowerCase();
    if (!newTag) return;
    if (tags.length >= 5) return setError("You can only add up to 5 tags.");
    if (newTag.length > 30) return setError("Tags cannot be longer than 30 characters.");
    if (tags.includes(newTag)) return setError("You already added this tag.");
    
    setTags([...tags, newTag]);
    setTagInput("");
    setError(null);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (selectedFiles.length + files.length > 5) {
        return setError("You can only upload up to 5 images.");
      }
      setSelectedFiles(prev => [...prev, ...files]);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !body.trim()) {
      setError("Title and body are required.");
      return;
    }

    setLoading(true);

    try {
      // 1. Create the post
      const newPost = await api.post<{ _id: string }>("/api/posts", {
        title,
        body,
        tags,
        status,
      });

      // 2. Upload the images if any were selected
      for (const file of selectedFiles) {
        await uploadPostImage(newPost._id, file);
      }

      // 3. Redirect
      router.push("/my/posts");
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.messages.join(", "));
      } else {
        setError("Failed to create post.");
      }
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-3xl mt-8">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/my/posts" className="text-brand-steel hover:text-brand-navy font-semibold transition-colors">
          ← Back
        </Link>
        <h1 className="text-3xl font-bold text-brand-navy">Create New Post</h1>
      </div>

      {error && <div className="bg-brand-maroon/10 text-brand-maroon p-4 rounded-md mb-6">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-background border border-brand-steel/30 rounded-lg p-6 shadow-sm">
        
        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-brand-steel/40 rounded-md p-2 focus:ring-2 focus:ring-brand-navy outline-none transition-all"
            placeholder="My Trip to Paris..."
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Body *</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full border border-brand-steel/40 rounded-md p-2 focus:ring-2 focus:ring-brand-navy outline-none transition-all"
            rows={8}
            placeholder="Write your story here..."
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Tags (Max 5)</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              className="border border-brand-steel/40 rounded-md p-2 flex-grow focus:ring-2 focus:ring-brand-navy outline-none"
              placeholder="Add a tag (e.g., travel)"
              maxLength={30}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
            />
            <button type="button" onClick={handleAddTag} className="bg-brand-tan text-brand-navy font-semibold px-6 rounded-md">Add</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t} className="bg-brand-tan/40 text-brand-navy text-sm px-3 py-1 rounded-full flex items-center gap-2 font-semibold">
                {t}
                <button type="button" onClick={() => handleRemoveTag(t)} className="text-brand-maroon font-bold text-lg hover:scale-125">×</button>
              </span>
            ))}
          </div>
        </div>

        {/* Image Upload */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Images (Max 5)</label>
          <input
            type="file"
            accept="image/jpeg, image/png, image/webp"
            multiple
            onChange={handleFileChange}
            className="block w-full text-sm text-brand-steel file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-navy file:text-white hover:file:opacity-90"
          />
          {selectedFiles.length > 0 && (
            <ul className="mt-3 space-y-1">
              {selectedFiles.map((file, i) => (
                <li key={i} className="text-sm flex justify-between bg-brand-steel/10 px-3 py-1.5 rounded-md">
                  <span className="truncate">{file.name}</span>
                  <button type="button" onClick={() => setSelectedFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-brand-maroon font-bold hover:scale-110">Remove</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Status</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer text-brand-coffee">
              <input type="radio" checked={status === "Draft"} onChange={() => setStatus("Draft")} className="accent-brand-navy" />
              <span>Save as Draft</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-brand-coffee">
              <input type="radio" checked={status === "Published"} onChange={() => setStatus("Published")} className="accent-brand-navy" />
              <span>Publish</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t border-brand-steel/20">
          <Link href="/my/posts" className="text-brand-steel font-semibold py-2 px-4 rounded-md hover:bg-brand-steel/10">Cancel</Link>
          <button type="submit" disabled={loading} className="bg-brand-navy text-background font-semibold px-6 py-2 rounded-md hover:opacity-90 disabled:opacity-50">
            {loading ? "Saving..." : "Save Post"}
          </button>
        </div>
      </form>
    </div>
  );
}