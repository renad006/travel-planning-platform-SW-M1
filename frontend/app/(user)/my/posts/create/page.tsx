"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import Link from "next/link";

export default function CreatePostPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"Draft" | "Published">("Draft");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle adding a tag
  const handleAddTag = () => {
    const newTag = tagInput.trim().toLowerCase();
    if (!newTag) return;
    if (tags.length >= 5) {
      setError("You can only add up to 5 tags.");
      return;
    }
    if (newTag.length > 30) {
      setError("Tags cannot be longer than 30 characters.");
      return;
    }
    if (tags.includes(newTag)) {
      setError("You already added this tag.");
      return;
    }
    setTags([...tags, newTag]);
    setTagInput("");
    setError(null);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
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
      const newPost = await api.post<any>("/api/posts", {
        title,
        body,
        tags,
        status,
      });

      // Redirect to the post's edit page or the my-posts page
      router.push("/my/posts");
    } catch (err) {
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
        <Link href="/my/posts" className="text-slate-gray hover:text-primary">
          ← Back
        </Link>
        <h1 className="text-3xl font-bold text-primary">Create New Post</h1>
      </div>

      {error && <div className="bg-red-50 text-red-500 p-4 rounded-md mb-6">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white border border-slate-gray rounded-lg p-6 shadow-sm">
               {/* Title */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-brand-steel/40 rounded-md p-2 focus:ring-2 focus:ring-brand-navy focus:border-transparent outline-none transition-all"
            placeholder="My Trip to Paris..."
            required
          />
        </div>

        {/* Body */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Body *</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full border border-brand-steel/40 rounded-md p-2 focus:ring-2 focus:ring-brand-navy focus:border-transparent outline-none transition-all"
            rows={8}
            placeholder="Write your story here..."
            required
          />
        </div>

        {/* Tags */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-primary mb-2">Tags (Max 5)</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              className="border border-slate-gray rounded-md p-2 flex-grow"
              placeholder="Add a tag (e.g., travel)"
              maxLength={30}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
            />
                   <button 
  type="button" 
  onClick={handleAddTag} 
  className="bg-brand-tan text-brand-navy font-semibold px-6 rounded-md transition-all duration-200 hover:opacity-80 hover:scale-105 active:scale-95 shadow-sm"
>
  Add
</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t} className="bg-brand-tan/40 text-primary text-sm px-3 py-1 rounded-full flex items-center gap-2">
                {t}
                <button 
  type="button" 
  onClick={() => handleRemoveTag(t)} 
  className="text-brand-maroon font-bold text-lg transition-transform hover:scale-125"
>
  ×
</button>
              </span>
            ))}
          </div>
        </div>

        {/* Status */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-primary mb-2">Status</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="Draft"
                checked={status === "Draft"}
                onChange={() => setStatus("Draft")}
                className="accent-primary"
              />
              <span>Save as Draft</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="Published"
                checked={status === "Published"}
                onChange={() => setStatus("Published")}
                className="accent-primary"
              />
              <span>Publish</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t border-slate-gray/30">
                    <Link 
            href="/my/posts" 
            className="text-brand-steel font-semibold py-2 px-4 rounded-md transition-colors hover:bg-brand-steel/10 hover:text-brand-navy"
            >
            Cancel
            </Link>
           <button 
            type="submit" 
            disabled={loading} 
            className="bg-brand-navy text-background font-semibold px-6 py-2 rounded-md transition-all duration-200 hover:opacity-90 hover:scale-105 active:scale-95 shadow-md hover:shadow-lg disabled:opacity-50 disabled:hover:scale-100"
            >
            {loading ? "Saving..." : "Save Post"}
            </button>
        </div>
      </form>
    </div>
  );
}