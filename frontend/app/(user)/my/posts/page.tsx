"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getMyPosts } from "@/features/blog/api.client";
import { useAuth } from "@/lib/auth";

export default function MyPostsPage() {
  const { user, loading: authLoading } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) return; // The proxy will redirect, but just in case

    async function fetchPosts() {
      try {
        const data = await getMyPosts(1);
        setPosts(data.data || []); // Backend returns { data: [...], meta: {...} }
      } catch (err: any) {
        setError(err.message || "Failed to load your posts");
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, [user, authLoading]);

  if (loading) return <div className="p-10 text-center text-slate-gray">Loading your posts...</div>;

  return (
    <div className="container mx-auto p-6 max-w-5xl mt-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-primary">My Posts</h1>
        <Link 
          href="/my/posts/create" 
          className="bg-primary text-white font-semibold px-6 py-2 rounded-md hover:bg-opacity-90"
        >
          + Create New Post
        </Link>
      </div>

      {error && <div className="bg-red-50 text-red-500 p-4 rounded-md mb-4">{error}</div>}

      {posts.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-slate-gray rounded-lg bg-white">
          <p className="text-slate-gray text-lg mb-4">You haven't written any posts yet.</p>
          <Link href="/my/posts/create" className="text-primary font-semibold hover:underline">
            Write your first post →
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-slate-gray rounded-lg overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-brand-tan/20 text-primary border-b border-slate-gray">
                <th className="p-4 font-semibold">Title</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold">Stats</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post._id} className="border-b border-slate-gray/50 hover:bg-gray-50">
                  <td className="p-4 text-coffee font-medium">{post.title}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-xs rounded-full font-bold ${
                      post.status === 'Published' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'
                    }`}>
                      {post.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-slate-gray">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-sm text-slate-gray">
                    ❤️ {post.likeCount} • 💬 {post.commentCount}
                  </td>
                  <td className="p-4 text-right space-x-3">
                    <Link href={`/my/posts/${post._id}/edit`} className="text-primary hover:underline font-semibold text-sm">
                      Edit
                    </Link>
                    <button className="text-red-500 hover:underline font-semibold text-sm">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}