"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { deleteMyPost, getMyPosts } from "@/features/blog/api.client";
import { useAuth } from "@/lib/auth";
import { Post } from '@/features/blog/types';

export default function MyPostsPage() {
  const { user, loading: authLoading } = useAuth();
const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // State for the custom delete modal
  const [postToDelete, setPostToDelete] = useState<string | null>(null);
const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) return; // The proxy will redirect, but just in case

    async function fetchPosts() {
      try {
        const data = await getMyPosts(1);
        setPosts(data.data || []); // Backend returns { data: [...], meta: {...} }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load your posts");
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, [user, authLoading]);

  // The actual delete function
    async function confirmDelete() {
    if (!postToDelete) return;
    
    try {
      await deleteMyPost(postToDelete);
      setPosts((prev) => prev.filter((p) => p._id !== postToDelete));
      setPostToDelete(null);
      
      // Show the toast and hide it after 3 seconds
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      
    } catch { /* ignore */ } {
      alert("Failed to delete post");
    }
  }

  if (loading) return <div className="p-10 text-center text-brand-steel">Loading your posts...</div>;

  return (
    <div className="container mx-auto p-6 max-w-5xl mt-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-brand-navy">My Posts</h1>
       <Link 
  href="/my/posts/create" 
  className="bg-brand-navy text-background font-semibold px-6 py-2 rounded-md transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 shadow-sm hover:shadow-md"
>
  + Create New Post
</Link>
      </div>

      {error && <div className="bg-brand-maroon/10 text-brand-maroon p-4 rounded-md mb-4">{error}</div>}

      {posts.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-brand-steel/30 rounded-lg bg-background">
          <p className="text-brand-steel text-lg mb-4">You haven&apos;t written any posts yet.</p>
          <Link href="/my/posts/create" className="text-brand-navy font-semibold hover:underline">
            Write your first post →
          </Link>
        </div>
      ) : (
        <div className="bg-background border border-brand-steel/30 rounded-lg overflow-hidden shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-brand-tan/30 text-brand-navy border-b border-brand-steel/30">
                <th className="p-4 font-semibold">Title</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold">Stats</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post._id} className="border-b border-brand-steel/20 hover:bg-brand-tan/10 transition-colors">
                  <td className="p-4 text-brand-coffee font-medium truncate max-w-[200px]">{post.title}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 text-xs rounded-full font-bold ${
                      post.status === 'Published' ? 'bg-green-100 text-green-800' : 'bg-brand-steel/20 text-brand-steel'
                    }`}>
                      {post.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-brand-steel">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-sm text-brand-steel">
                    ❤️ {post.likeCount} • 💬 {post.commentCount}
                  </td>
                  <td className="p-4 text-right space-x-4">
                    <Link href={`/my/posts/${post._id}/edit`} className="text-brand-navy hover:underline font-semibold text-sm">
                      Edit
                    </Link>
                    <button 
                      onClick={() => setPostToDelete(post._id)}
                      className="text-brand-maroon font-semibold text-sm hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Custom Confirm Dialog Modal */}
      {postToDelete && (
        /* Overlay */
        <div className="fixed inset-0 bg-brand-navy/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          
          {/* The Modal: Off-white background, subtle Tan border */}
          <div className="bg-background border-2 border-brand-tan rounded-xl p-8 max-w-md w-full shadow-2xl">
            
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-brand-maroon/10 flex items-center justify-center">
                <span className="text-2xl text-brand-maroon">⚠️</span>
              </div>
              <h3 className="text-2xl font-bold text-brand-navy">Delete Post?</h3>
            </div>
            
            <p className="text-brand-coffee text-base mb-8">
              Are you absolutely sure you want to delete this post? This action cannot be undone and will remove all associated likes, comments, and images.
            </p>

            <div className="flex justify-end gap-4">
              {/* Cancel Button: Changed to Space Cadet (brand-navy) */}
              <button 
                onClick={() => setPostToDelete(null)}
                className="px-6 py-2 rounded-lg border-2 border-brand-navy text-brand-navy font-bold hover:bg-brand-navy hover:text-background transition-colors"
              >
                Cancel
              </button>
              
              {/* Delete Button: Hollow by default, fills on hover */}
              <button 
                onClick={confirmDelete}
                className="border-2 border-brand-maroon text-brand-maroon px-6 py-2 rounded-lg font-bold hover:bg-brand-maroon hover:text-background transition-colors shadow-sm"
              >
                Delete Post
              </button>
            </div>
            
          </div>
        </div>
      )}
             {/* Toast Notification */}
      {showToast && (
        <div className="fixed inset-0 flex items-center justify-center z-[100] pointer-events-none">
          <div className="bg-brand-navy text-background px-8 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in zoom-in duration-300 pointer-events-auto border border-brand-steel/50">
            <span className="text-2xl">✅</span>
            <span className="font-semibold text-lg tracking-wide">Post deleted successfully</span>
          </div>
        </div>
      )}
    </div>
  );
}