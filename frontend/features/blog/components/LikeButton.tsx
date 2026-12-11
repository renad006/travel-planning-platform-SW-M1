"use client";

import { useState, useEffect } from "react";
import { api, ApiError } from "@/lib/api";

const HeartIcon = ({ filled }: { filled: boolean }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="20" 
    height="20" 
    viewBox="0 0 24 24" 
    fill={filled ? "currentColor" : "none"} 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className="transition-all duration-300"
  >
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
  </svg>
);

export default function LikeButton({
  postId,
  initialLikes,
  initialLikedByMe,
}: {
  postId: string;
  initialLikes: number;
  initialLikedByMe: boolean;
}) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(initialLikedByMe);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Verify the actual state when the component mounts
  useEffect(() => {
    async function checkStatus() {
      try {
        const data = await api.get<{ likedByMe: boolean; likeCount: number }>(`/api/posts/${postId}`);
        setIsLiked(data.likedByMe || false);
        setLikes(data.likeCount);
      } catch  {
        // Ignore errors if not logged in
      }
    }
    checkStatus();
  }, [postId]);

  async function toggleLike() {
    if (loading) return;
    setLoading(true);
    setError(null);

    const previousIsLiked = isLiked;
    const previousLikes = likes;

    setIsLiked(!isLiked);
   setLikes(isLiked ? Math.max(0, likes - 1) : likes + 1);

    try {
      if (isLiked) {
        await api.delete(`/api/posts/${postId}/like`);
      } else {
        await api.post(`/api/posts/${postId}/like`);
      }
    } catch (err) {
      setIsLiked(previousIsLiked);
      setLikes(previousLikes);
      
      if (err instanceof ApiError) {
        setError(err.messages[0]);
      } else {
        setError("Failed to update like");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center relative">
      <button
        onClick={toggleLike}
        disabled={loading}
        className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-semibold transition-all duration-200 hover:scale-105 active:scale-95 ${
          isLiked
            ? "text-brand-maroon" 
            : "text-brand-maroon/70 hover:text-brand-maroon" 
        }`}
      >
        <HeartIcon filled={isLiked} />
        <span>{likes}</span>
      </button>
      {error && <p className="text-brand-maroon text-xs absolute -bottom-6 w-32 text-center">{error}</p>}
    </div>
  );
}