import Link from 'next/link';
import { getPostsByTag } from '@/features/blog/api';
import { Post } from '@/features/blog/types';

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const HeartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
  </svg>
);

const MessageIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>
  </svg>
);

export default async function TagPage({
  params,
  searchParams,
}: {
  params: Promise<{ tag: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams.page) || 1;
  
  const data = await getPostsByTag(resolvedParams.tag, page);
  const posts: Post[] = data.data || [];

  return (
    <div className="container mx-auto p-4 max-w-5xl mt-8">
      <Link 
        href="/blog" 
        className="group text-brand-steel hover:text-brand-navy font-semibold mb-6 inline-flex items-center gap-2 transition-colors"
      >
        <span className="transition-transform duration-200 group-hover:-translate-x-1">←</span>
        Back to Blog
      </Link>

      <div className="bg-brand-tan/20 border border-brand-tan/50 rounded-lg p-8 mb-8 text-center">
        <h1 className="text-3xl font-bold text-brand-navy mb-2">
          Posts tagged with <span className="text-brand-maroon">#{resolvedParams.tag}</span>
        </h1>
        <p className="text-brand-coffee font-medium">Found {data.meta?.total || posts.length} posts</p>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-brand-steel/30 rounded-lg bg-background">
          <p className="text-brand-steel text-lg">No posts found with this tag.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => (
            <div 
              key={post._id} 
              className="group border-2 border-brand-coffee/40 rounded-lg p-6 bg-background shadow-sm hover:shadow-lg hover:border-brand-coffee hover:-translate-y-1 transition-all duration-200 flex flex-col"
            >
              
              <div className="mb-3">
                <Link 
                 href={`/authors/${(post.authorId as { _id: string })._id || post.authorId}`}
                  className="inline-flex items-center gap-1.5 bg-brand-maroon/10 text-brand-maroon text-xs font-bold px-3 py-1.5 rounded-full hover:bg-brand-maroon hover:text-background transition-all duration-200"
                >
                  <UserIcon />
                 By {(post.authorId as { name: string }).name || 'Author'}
                </Link>
              </div>

              {/* Added group-hover:text-brand-maroon to the title */}
              <h2 className="text-2xl font-bold text-brand-navy mb-2 line-clamp-2 group-hover:text-brand-maroon transition-colors">
                {post.title}
              </h2>
              <p className="text-brand-steel mb-4 line-clamp-3 flex-grow">{post.body}</p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.map((t: string) => (
                  <Link 
                    key={t} 
                    href={`/tags/${t}`}
                    className="bg-brand-tan/40 text-brand-navy text-xs px-3 py-1 rounded-full font-semibold hover:bg-brand-tan transition-colors z-10"
                  >
                    #{t}
                  </Link>
                ))}
              </div>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-brand-steel/20">
                <div className="text-sm text-brand-steel flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-brand-maroon font-medium">
                    <HeartIcon /> {post.likeCount}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MessageIcon /> {post.commentCount}
                  </span>
                </div>
                
                {/* Changed to group/link so it doesn't trigger the card's group-hover */}
                <Link 
                  href={`/blog/${post._id}`} 
                  className="group/link flex items-center gap-1 text-brand-navy font-semibold text-sm transition-colors hover:text-brand-maroon"
                >
                  Read more 
                  <span className="transition-transform duration-200 group-hover/link:translate-x-1">
                    →
                  </span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}