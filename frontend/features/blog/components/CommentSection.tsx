"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Comment } from "../types";
import { AdminModerationButtons } from "@/features/admin/components/AdminModerationButtons";

const MessageIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-steel">
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>
  </svg>
);

export default function CommentSection({
  postId,
  initialComments,
}: {
  postId: string;
  initialComments: Comment[];
}) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim() || newComment.length > 500) return;
    setLoading(true);
    setError(null);

    try {
      const created = await api.post<Comment>(`/api/posts/${postId}/comments`, {
        text: newComment,
      });
      setComments([...comments, created]);
      setNewComment("");
    } catch (err) {
      if (err instanceof ApiError) setError(err.messages[0]);
      else setError("Failed to post comment");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this comment?")) return;
    try {
      await api.delete(`/api/comments/${id}`);
      setComments(comments.filter((c) => c._id !== id));
    } catch  {
      alert("Failed to delete comment");
    }
  }

  async function handleEdit(id: string) {
    if (!editText.trim() || editText.length > 500) return;
    try {
      const updated = await api.patch<Comment>(`/api/comments/${id}`, {
        text: editText,
      });
      setComments(comments.map((c) => (c._id === id ? updated : c)));
      setEditingId(null);
    } catch  {
      alert("Failed to edit comment");
    }
  }

  return (
    <div id="comments" className="mt-12 border-t border-brand-steel/30 pt-8 scroll-mt-24">
      <div className="flex items-center gap-3 mb-8">
        <MessageIcon />
        <h3 className="text-2xl font-bold text-brand-navy">
          Comments ({comments.length})
        </h3>
      </div>

      <div className="space-y-6 mb-10">
        {comments.length === 0 ? (
          <p className="text-brand-steel italic">No comments yet. Be the first!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className={`bg-background border border-brand-steel/20 rounded-lg p-4 shadow-sm ${comment.isHidden ? 'opacity-50' : ''}`}>
              <div className="flex justify-between items-start mb-2">
                <div className="text-sm text-brand-steel">
                  <span className="font-semibold text-brand-navy">
                    {comment.authorId === user?._id 
                      ? "You" 
                   : (typeof comment.authorId === "object" ? comment.authorId?.name : undefined) || "User"}
                  </span>
                  <span className="mx-2">•</span>
                  <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                  {comment.isHidden && <span className="ml-2 text-xs font-bold text-destructive bg-destructive/10 px-2 py-0.5 rounded">HIDDEN</span>}
                </div>

                <div className="flex gap-3 text-sm items-center">
                  {user && comment.authorId === user._id && (
                    <>
                      <button
                        onClick={() => {
                          setEditingId(comment._id);
                          setEditText(comment.text);
                        }}
                        className="text-brand-steel hover:text-brand-navy font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(comment._id)}
                        className="text-brand-maroon hover:opacity-70 font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
                      >
                        Delete
                      </button>
                    </>
                  )}

                  {/* Reusable Admin Moderation Buttons */}
                  <AdminModerationButtons targetType="comment" targetId={comment._id} />
                </div>
              </div>

              {editingId === comment._id ? (
                <div className="mt-2">
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full border border-brand-steel/40 rounded-md p-2 text-brand-coffee focus:ring-2 focus:ring-brand-navy outline-none transition-all"
                    rows={2}
                    maxLength={500}
                  />
                  <div className="flex gap-2 mt-2 justify-end">
                    <button onClick={() => setEditingId(null)} className="text-sm text-brand-steel font-semibold hover:text-brand-navy transition-colors">Cancel</button>
                    <button onClick={() => handleEdit(comment._id)} className="text-sm bg-brand-navy text-background px-3 py-1 rounded transition-all hover:scale-105 active:scale-95">Save</button>
                  </div>
                </div>
              ) : (
                <p className="text-brand-coffee whitespace-pre-wrap">{comment.text}</p>
              )}
            </div>
          ))
        )}
      </div>

      <div className="bg-background border border-brand-steel/20 rounded-xl p-6 shadow-sm">
        <h4 className="text-lg font-bold text-brand-navy mb-4">Leave a Reply</h4>
        
        {user ? (
          <form onSubmit={handleSubmit}>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment (max 500 characters)..."
              className="w-full border border-brand-steel/40 rounded-md p-3 text-brand-coffee focus:outline-none focus:ring-2 focus:ring-brand-navy transition-all"
              rows={4}
              maxLength={500}
            />
            <div className="flex justify-between items-center mt-3">
              <span className="text-xs text-brand-steel">{newComment.length}/500</span>
              <button
                type="submit"
                disabled={loading || !newComment.trim()}
                className="bg-brand-navy text-background px-6 py-2 rounded-md font-semibold transition-all duration-200 hover:opacity-90 hover:scale-105 active:scale-95 disabled:opacity-50 shadow-sm"
              >
                {loading ? "Posting..." : "Post Comment"}
              </button>
            </div>
            {error && <p className="text-brand-maroon text-sm mt-2">{error}</p>}
          </form>
        ) : (
          <div className="bg-brand-tan/20 border border-brand-tan/50 p-6 rounded-md text-center flex flex-col items-center gap-4">
            <p className="text-brand-coffee font-medium">You must be logged in to leave a comment.</p>
            <button
              onClick={() => router.push(`/login?returnTo=${encodeURIComponent(pathname)}`)}
              className="bg-brand-navy text-background px-6 py-2 rounded-md font-semibold transition-all duration-200 hover:opacity-90 hover:scale-105 active:scale-95 shadow-sm"
            >
              Log in to Comment
            </button>
          </div>
        )}
      </div>
    </div>
  );
}