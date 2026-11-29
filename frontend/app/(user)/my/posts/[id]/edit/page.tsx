"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {  ApiError } from "@/lib/api";
import { getMyPostById, updatePost } from "@/features/blog/api.client";
import Link from "next/link";

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams();
  const postId = params.id as string;

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"Draft" | "Published">("Draft");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch the post data on mount
  useEffect(() => {
    async function fetchPost() {
      try {
        const post = await getMyPostById(postId);
        setTitle(post.title);
        setBody(post.body);
        setStatus(post.status);
        setTags(post.tags || []);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load your posts");
      } finally {
        setLoading(false);
      }
    }
    fetchPost();
  }, [postId]);

  const handleAddTag = () => {
    const newTag = tagInput.trim().toLowerCase();
    if (!newTag) return;
    if (tags.length >= 5) return setError("Max 5 tags.");
    if (newTag.length > 30) return setError("Tag too long.");
    if (tags.includes(newTag)) return setError("Tag already added.");
    setTags([...tags, newTag]);
    setTagInput("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !body.trim()) {
      setError("Title and body are required.");
      return;
    }

    setSaving(true);

    try {
      await updatePost(postId, { title, body, tags, status });
      router.push("/my/posts");
    } catch (err) {
      if (err instanceof ApiError) setError(err.messages.join(", "));
      else setError("Failed to update post.");
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-gray">Loading post...</div>;
  if (error && !title) return <div className="p-10 text-center text-red-500">{error}</div>;

  return (
    <div className="container mx-auto p-6 max-w-3xl mt-8">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/my/posts" className="text-slate-gray hover:text-primary">
          ← Back
        </Link>
        <h1 className="text-3xl font-bold text-primary">Edit Post</h1>
      </div>

      {error && <div className="bg-red-50 text-red-500 p-4 rounded-md mb-6">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white border border-slate-gray rounded-lg p-6 shadow-sm">
        {/* Title */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-primary mb-2">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-slate-gray rounded-md p-2 focus:ring-2 focus:ring-primary"
            required
          />
        </div>

        {/* Body */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-primary mb-2">Body *</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full border border-slate-gray rounded-md p-2 focus:ring-2 focus:ring-primary"
            rows={8}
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
              maxLength={30}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
            />
            <button type="button" onClick={handleAddTag} className="bg-brand-tan text-primary font-semibold px-4 rounded-md">
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t} className="bg-brand-tan/40 text-primary text-sm px-3 py-1 rounded-full flex items-center gap-2">
                {t}
                <button type="button" onClick={() => setTags(tags.filter((x) => x !== t))} className="text-caput-mortuum hover:text-red-700">×</button>
              </span>
            ))}
          </div>
        </div>

        {/* Status */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-primary mb-2">Status</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" checked={status === "Draft"} onChange={() => setStatus("Draft")} className="accent-primary" />
              <span>Save as Draft</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" checked={status === "Published"} onChange={() => setStatus("Published")} className="accent-primary" />
              <span>Publish</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t border-slate-gray/30">
          <Link href="/my/posts" className="text-slate-gray font-semibold py-2">Cancel</Link>
          <button type="submit" disabled={saving} className="bg-primary text-white font-semibold px-6 py-2 rounded-md hover:bg-opacity-90 disabled:opacity-50">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}