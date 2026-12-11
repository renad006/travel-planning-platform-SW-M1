"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteMyPost, getMyPosts } from "@/features/blog/api.client";
import { useAuth } from "@/lib/auth";
import { Post } from '@/features/blog/types';

// 1. Custom Background Component
const MyPostsDoodles = () => {
  const CSS = `
    @keyframes itn-float { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-10px) rotate(3deg); } }
    @keyframes itn-sway { 0%,100% { transform: rotate(-14deg); } 50% { transform: rotate(14deg); } }
    @keyframes itn-fly { 0%,100% { transform: translate(0,0); } 50% { transform: translate(8px,-14px); } }
    @keyframes itn-spin { to { transform: rotate(360deg); } }
    .itn-float, .itn-sway, .itn-fly, .itn-spin { transform-box: fill-box; transform-origin: center; }
    .itn-float { animation: itn-float 6s ease-in-out infinite; }
    .itn-sway { animation: itn-sway 5s ease-in-out infinite; }
    .itn-fly { animation: itn-fly 7s ease-in-out infinite; }
    .itn-spin { animation: itn-spin 40s linear infinite; }
    @media (prefers-reduced-motion: reduce) {
      .itn-float, .itn-sway, .itn-fly, .itn-spin { animation: none; }
    }
  `;
  const stripStyle = { width: "calc((100% - 64rem) / 2)" } as const;

  function Heart({ x, y, delay }: { x: number; y: number; delay?: string }) {
    return (
      <g transform={`translate(${x} ${y}) scale(1.5)`}>
        <g className="itn-float text-brand-maroon" style={{ animationDelay: delay }}>
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" fill="currentColor" />
        </g>
      </g>
    );
  }
  function Camera({ x, y, delay }: { x: number; y: number; delay?: string }) {
    return (
      <g transform={`translate(${x} ${y}) scale(1.5)`}>
        <g className="itn-float text-brand-navy" style={{ animationDelay: delay }}>
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" fill="currentColor" />
          <circle cx="12" cy="13" r="3" className="fill-background" />
        </g>
      </g>
    );
  }
  function Comment({ x, y, delay }: { x: number; y: number; delay?: string }) {
    return (
      <g transform={`translate(${x} ${y}) scale(1.5)`}>
        <g className="itn-float text-brand-coffee" style={{ animationDelay: delay }}>
          <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" fill="currentColor" />
        </g>
      </g>
    );
  }
  function Tag({ x, y, delay }: { x: number; y: number; delay?: string }) {
    return (
      <g transform={`translate(${x} ${y}) rotate(-12) scale(1.5)`}>
        <g className="itn-float text-brand-tan" style={{ animationDelay: delay }}>
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" fill="currentColor" />
          <circle cx="7" cy="7" r="1.5" className="fill-background" />
        </g>
      </g>
    );
  }

  function Route({ d, tone }: { d: string; tone: "tan" | "steel" }) {
    return (
      <path d={d} className={tone === "tan" ? "text-brand-tan" : "text-brand-steel"} stroke="currentColor" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" opacity="0.85" />
    );
  }

  function LeftA() {
    return (
      <>
        <Route d="M 100 0 C 20 90, 160 190, 110 300 S 30 480, 120 600 S 170 800, 100 1000" tone="tan" />
        <Heart x={95} y={100} />
        <Camera x={100} y={280} />
        <Tag x={110} y={450} />
        <Comment x={100} y={650} delay="-2s" />
        <Heart x={100} y={820} delay="-1s" />
        <Camera x={95} y={950} delay="-3s" />
      </>
    );
  }
  function LeftB() {
    return (
      <>
        <Route d="M 100 0 C 170 100, 40 220, 90 330 S 160 520, 80 640 S 30 860, 100 1000" tone="steel" />
        <Comment x={100} y={130} delay="-2s" />
        <Tag x={95} y={310} delay="-1s" />
        <Camera x={105} y={480} delay="-3s" />
        <Heart x={100} y={680} delay="-2s" />
        <Tag x={100} y={850} delay="-1s" />
        <Comment x={95} y={960} delay="-4s" />
      </>
    );
  }
  function RightA() {
    return (
      <>
        <Route d="M 100 0 C 170 90, 40 200, 100 320 S 160 520, 90 620 S 30 820, 100 1000" tone="steel" />
        <Camera x={100} y={110} delay="-2s" />
        <Heart x={100} y={290} delay="-4s" />
        <Tag x={95} y={460} delay="-3s" />
        <Comment x={100} y={640} delay="-1s" />
        <Heart x={100} y={810} delay="-3s" />
        <Camera x={95} y={950} delay="-2s" />
      </>
    );
  }
  function RightB() {
    return (
      <>
        <Route d="M 100 0 C 30 100, 160 230, 110 350 S 40 540, 120 660 S 170 860, 100 1000" tone="tan" />
        <Tag x={100} y={140} delay="-3s" />
        <Comment x={100} y={320} delay="-1s" />
        <Heart x={100} y={500} delay="-2s" />
        <Camera x={95} y={680} delay="-3s" />
        <Comment x={100} y={860} delay="-1s" />
        <Heart x={95} y={980} delay="-2s" />
      </>
    );
  }

  const LEFT = [LeftA, LeftB, LeftA, LeftB, LeftA, LeftB];
  const RIGHT = [RightA, RightB, RightA, RightB, RightA, RightB];

  function Strip({ side, tiles }: { side: "left" | "right"; tiles: (() => React.JSX.Element)[] }) {
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-y-0 ${side === "left" ? "left-0" : "right-0"} hidden overflow-hidden xl:block`} style={stripStyle}>
        <div className="flex flex-col">
          {tiles.map((Tile, i) => (
            <svg key={i} viewBox="0 0 200 1000" preserveAspectRatio="xMidYMid meet" className="block h-auto w-full shrink-0" fill="none">
              <Tile />
            </svg>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{CSS}</style>
      <Strip side="left" tiles={LEFT} />
      <Strip side="right" tiles={RIGHT} />
    </>
  );
};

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
    <div className="relative isolate min-h-screen">
      <MyPostsDoodles />

      <div className="relative z-10 container mx-auto p-6 max-w-5xl mt-8">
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
                      if (post.isHidden) return;
                      if (post.status === "Draft") setDraftToView(post);
                      else router.push(`/blog/${post._id}`);
                    }}
                    className={`group border-b border-brand-steel/20 transition-all duration-200 ${
                      post.isHidden 
                        ? "opacity-60 cursor-not-allowed bg-brand-steel/5" 
                        : "cursor-pointer hover:bg-brand-tan/10 hover:scale-[1.01]"
                    }`}
                  >
                    <td className="p-4 text-brand-coffee font-medium relative">
                      <div className="flex items-center gap-2">
                        <span className="truncate max-w-[200px]">{post.title}</span>
                        {post.isHidden && (
                          <span className="bg-brand-maroon/10 text-brand-maroon text-[10px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap">
                            Hidden
                          </span>
                        )}
                      </div>
                      <span className="absolute -top-2 left-4 bg-brand-navy text-background text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10 hidden md:block shadow-md">
                        {post.isHidden 
                          ? "This post has been hidden by an admin" 
                          : post.status === "Draft" 
                          ? "This post is not published yet" 
                          : "Click to view post"}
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
                        onClick={(e) => { e.stopPropagation(); setPostToDelete(post._id); }}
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
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-navy">
                    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                    <path d="M14 2v6h6" />
                    <path d="M8 13h8" />
                    <path d="M8 17h5" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-brand-navy">This post is still a draft</h3>
              </div>
              <p className="text-brand-coffee text-base mb-3">
                <span className="font-semibold">{draftToView.title}</span> hasn&apos;t been published yet.
              </p>
              <p className="text-brand-steel text-sm mb-8">
                Draft posts aren&apos;t publicly available, so you can&apos;t view or interact with them until you publish them.
              </p>
              <div className="flex flex-wrap justify-end gap-3">
                <button type="button" onClick={() => setDraftToView(null)} className="px-5 py-2 rounded-lg border-2 border-brand-navy text-brand-navy font-bold hover:bg-brand-navy hover:text-background transition-colors">
                  Stay on My Posts
                </button>
                <button type="button" onClick={() => {
                  const id = draftToView._id;
                  setDraftToView(null);
                  router.push(`/my/posts/${id}/edit`);
                }} className="px-5 py-2 rounded-lg bg-brand-navy text-background font-bold hover:opacity-90 transition-all">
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
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-maroon">
                    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
                    <path d="M12 9v4"/>
                    <path d="M12 17h.01"/>
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-brand-navy">Delete Post?</h3>
              </div>
              <p className="text-brand-coffee text-base mb-8">
                Are you absolutely sure you want to delete this post? This action cannot be undone and will remove all associated likes, comments, and images.
              </p>
              <div className="flex justify-end gap-4">
                <button onClick={() => setPostToDelete(null)} className="px-6 py-2 rounded-lg border-2 border-brand-navy text-brand-navy font-bold hover:bg-brand-navy hover:text-background transition-colors">
                  Cancel
                </button>
                <button onClick={confirmDelete} className="border-2 border-brand-maroon text-brand-maroon px-6 py-2 rounded-lg font-bold hover:bg-brand-maroon hover:text-background transition-colors shadow-sm">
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
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-400">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <path d="m9 11 3 3L22 4"/>
              </svg>
              <span className="font-semibold text-lg tracking-wide">Post deleted successfully</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}