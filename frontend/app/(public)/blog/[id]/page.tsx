import { getPostById } from '@/features/blog/api';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import LikeButton from '@/features/blog/components/LikeButton';
import CommentSection from '@/features/blog/components/CommentSection';
import ReportButton from '@/features/blog/components/ReportButton';
import Image from 'next/image';
import { ApiError } from '@/lib/api';
import { AdminModerationButtons } from '@/features/admin/components/AdminModerationButtons';

const MessageIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-hover:scale-110">
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>
  </svg>
);

// ISR: Revalidate every 60 seconds
export const revalidate = 60;

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  let post;

  try {
    post = await getPostById(resolvedParams.id);
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <div className="container mx-auto p-4 max-w-3xl mt-8">
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-6">
          <Link href="/blog" className="group text-brand-steel hover:text-brand-navy font-semibold inline-flex items-center gap-2 transition-colors">
            <span className="transition-transform duration-200 group-hover:-translate-x-1">←</span>
            Back to Blog
          </Link>
          <Link href="/my/posts" className="group text-brand-steel hover:text-brand-navy font-semibold inline-flex items-center gap-2 transition-colors">
            <span className="transition-transform duration-200 group-hover:-translate-x-1">←</span>
            My Posts
          </Link>
        </div>
        
        {/* ADMIN BUTTONS */}
        <AdminModerationButtons targetType="post" targetId={post._id} redirectOnDelete="/blog" />
      </div>

      <article className="border border-brand-steel/30 rounded-xl p-8 bg-background shadow-sm">
        <h1 className="text-4xl font-bold text-brand-navy mb-4">{post.title}</h1>
        
        <div className="flex flex-wrap gap-2 mb-6">
          {post.tags.map((t) => (
            <Link key={t} href={`/tags/${t}`} className="bg-brand-tan text-brand-navy text-sm px-3 py-1 rounded-full font-semibold hover:opacity-80 transition-opacity">
              #{t}
            </Link>
          ))}
        </div>

        <div className="flex items-center justify-between text-sm text-brand-steel mb-8 border-b border-brand-steel/30 pb-4">
          <span>Published: {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}</span>
          
          <div className="flex items-center gap-6">
            <LikeButton 
              postId={post._id} 
              initialLikes={post.likeCount} 
              initialLikedByMe={post.likedByMe || false} 
            />

            <a href="#comments" className="group flex items-center gap-1.5 hover:text-brand-navy transition-colors relative">
              <MessageIcon /> 
              <span>{post.commentCount} Comments</span>
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-brand-navy text-background text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                Click to see comments
              </span>
            </a>
          </div>
        </div>

        {/* Images Grid */}
        {post.images && post.images.length > 0 && (
          <div className="grid grid-cols-2 gap-4 mb-8">
            {post.images.map((img) => (
              <Image key={img.id} src={img.url} alt="Post image" width={500} height={300} className="rounded-lg object-cover w-full h-48" />
            ))}
          </div>
        )}

        {/* Post Body */}
        <div className="text-brand-navy leading-relaxed whitespace-pre-wrap text-lg">
          {post.body}
        </div>
      </article>

      <div className="flex justify-end mt-4">
        <ReportButton targetType="post" targetId={post._id} />
      </div>

      <CommentSection postId={post._id} initialComments={post.comments || []} />
    </div>
  );
}