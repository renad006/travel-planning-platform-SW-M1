"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteMyPost, getMyPosts } from "@/features/blog/api.client";
import { useAuth } from "@/lib/auth";
import { Post } from '@/features/blog/types';

export default function MyPostsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [postToDelete, setPostToDelete] = useState<string | null>(null);
  const [draftToView, setDraftToView] = useState<Post | null>(null);
  const [showToast, setShowToast] = useState(false);

  const HeartIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
    </svg>
  );

  const MessageIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>
    </svg>
  );

  useEffect(() => {
    if (authLoading) return;
    if (!user) return; 

    async function fetchPosts() {
      try {
        const data = await getMyPosts(1);
        setPosts(data.data || []);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load your posts");
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, [user, authLoading]);

  async function confirmDelete() {
    if (!postToDelete) return;
    
    try {
      await deleteMyPost(postToDelete);
      setPosts((prev) => prev.filter((p) => p._id !== postToDelete));
      setPostToDelete(null);
      
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      
    } catch { 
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
                <tr 
                  key={post._id} 
                  onClick={() => {
  if (post.status === "Draft") {
    setDraftToView(post);
  } else {
    router.push(`/blog/${post._id}`);
  }
}}
                  className="group cursor-pointer border-b border-brand-steel/20 hover:bg-brand-tan/10 transition-all duration-200 hover:scale-[1.01]"
                >
                  {/* Title Column with Tooltip */}
                  <td className="p-4 text-brand-coffee font-medium relative">
                    <div className="truncate max-w-[200px]">
                      {post.title}
                    </div>
                    {/* Tooltip */}
                    <span className="absolute -top-2 left-4 bg-brand-navy text-background text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10 hidden md:block shadow-md">
                      {post.status === "Draft" ? "This post is not published yet" : "Click to view post"}
                    </span>
                  </td>
                  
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
                  
                  {/* Stats Column: Heart is Maroon, Message is Steel */}
                  <td className="p-4 text-sm flex items-center gap-3">
                    <span className="flex items-center gap-1.5 text-brand-maroon font-medium">
                      <HeartIcon /> {post.likeCount}
                    </span>
                    <span className="flex items-center gap-1.5 text-brand-steel font-medium">
                      <MessageIcon /> {post.commentCount}
                    </span>
                  </td>
                  
                  <td className="p-4 text-right space-x-4">
                    <Link 
                      href={`/my/posts/${post._id}/edit`} 
                      onClick={(e) => e.stopPropagation()} 
                      className="text-brand-navy hover:underline font-semibold text-sm"
                    >
                      Edit
                    </Link>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setPostToDelete(post._id);
                      }}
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


{/* Draft Notice Modal */}
{draftToView && (
  <div className="fixed inset-0 bg-brand-navy/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-background border-2 border-brand-tan rounded-xl p-8 max-w-md w-full shadow-2xl">

      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-full bg-brand-tan/30 flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-brand-navy"
          >
            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
            <path d="M14 2v6h6" />
            <path d="M8 13h8" />
            <path d="M8 17h5" />
          </svg>
        </div>

        <h3 className="text-2xl font-bold text-brand-navy">
          This post is still a draft
        </h3>
      </div>

      <p className="text-brand-coffee text-base mb-3">
        <span className="font-semibold">{draftToView.title}</span>
        {" "}hasn&apos;t been published yet.
      </p>

      <p className="text-brand-steel text-sm mb-8">
      Draft posts aren&apos;t publicly available, so you can&apos;t view or interact
with them until you publish them.
      </p>

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => setDraftToView(null)}
          className="px-5 py-2 rounded-lg border-2 border-brand-navy text-brand-navy font-bold hover:bg-brand-navy hover:text-background transition-colors"
        >
          Stay on My Posts
        </button>

        <button
          type="button"
          onClick={() => {
            const id = draftToView._id;
            setDraftToView(null);
            router.push(`/my/posts/${id}/edit`);
          }}
          className="px-5 py-2 rounded-lg bg-brand-navy text-background font-bold hover:opacity-90 transition-all"
        >
          Edit Draft
        </button>
      </div>

    </div>
  </div>
)}

      {/* Delete Modal */}
      {postToDelete && (
        <div className="fixed inset-0 bg-brand-navy/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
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
              <button 
                onClick={() => setPostToDelete(null)}
                className="px-6 py-2 rounded-lg border-2 border-brand-navy text-brand-navy font-bold hover:bg-brand-navy hover:text-background transition-colors"
              >
                Cancel
              </button>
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