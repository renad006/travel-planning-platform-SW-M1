
import Link from 'next/link';
import { getAuthorProfile } from '@/features/blog/api';
import { Post } from '@/features/blog/types';

function ArrowLeftIcon() {
  return (
    <svg
      className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      className="w-4 h-4 transition-transform duration-200 group-hover/link:translate-x-1"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    </svg>
  );
}

function MessageIcon() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
    </svg>
  );
}

export default async function AuthorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams.page) || 1;

  const data = await getAuthorProfile(resolvedParams.id, page);

  if (!data || !data.author) {
    return (
      <div className="container mx-auto max-w-5xl p-6 mt-8">
        <Link
          href="/blog"
          className="group inline-flex items-center gap-2 text-coffee font-semibold hover:text-brand-maroon transition-colors duration-200"
        >
          <ArrowLeftIcon />
          Back to Blog
        </Link>

        <div className="text-center py-16">
          <h1 className="text-3xl font-bold text-primary mb-3">
            Author not found
          </h1>
          <p className="text-coffee mb-6">
            We couldn&apos;t find the author you&apos;re looking for.
          </p>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 bg-primary text-background px-5 py-2.5 rounded-lg font-semibold hover:bg-brand-maroon transition-all duration-200 hover:scale-105 active:scale-95"
          >
            Return to Blog
            <ArrowRightIcon />
          </Link>
        </div>
      </div>
    );
  }

  const author = data.author;
  const posts = data.posts?.data || [];
  const totalPosts = data.posts?.meta?.total || 0;
  const totalPages = data.posts?.meta?.limit
    ? Math.ceil(totalPosts / data.posts.meta.limit)
    : 1;

  return (
    <div className="container mx-auto p-4 max-w-5xl mt-8">
      <Link
        href="/blog"
        className="group inline-flex items-center gap-2 text-coffee font-semibold mb-8 hover:text-brand-maroon transition-colors duration-200"
      >
        <ArrowLeftIcon />
        Back to Blog
      </Link>

      {/* Author Header */}
      <div className="relative overflow-hidden bg-primary text-background rounded-xl p-8 mb-10 shadow-md">
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-brand-tan/10" />
        <div className="absolute -right-4 -bottom-24 w-40 h-40 rounded-full bg-brand-tan/10" />

        <div className="relative flex flex-col sm:flex-row items-center sm:items-center gap-6">
          <div className="w-24 h-24 shrink-0 bg-brand-tan text-primary rounded-full flex items-center justify-center text-4xl font-bold shadow-inner">
            {author.name.charAt(0).toUpperCase()}
          </div>

          <div className="text-center sm:text-left">
            <p className="text-brand-tan text-sm font-semibold uppercase tracking-wider mb-2">
              Author profile
            </p>
            <h1 className="text-3xl font-bold mb-2">{author.name}</h1>
            <p className="text-brand-tan">
              Joined{' '}
              {new Date(author.joinDate).toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </p>
            <p className="text-background/80 mt-1">
              Published {totalPosts} {totalPosts === 1 ? 'post' : 'posts'}
            </p>
          </div>
        </div>
      </div>

      {/* Published Posts */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-2xl font-bold text-primary">
          Published Posts
        </h2>
        <span className="text-sm text-coffee">
          {totalPosts} {totalPosts === 1 ? 'post' : 'posts'}
        </span>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-brand-coffee/40 rounded-xl bg-background">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-brand-tan/40 flex items-center justify-center text-coffee">
            <MessageIcon />
          </div>
          <h3 className="text-lg font-bold text-primary mb-2">
            No published posts yet
          </h3>
          <p className="text-coffee">
            This author hasn&apos;t published any posts yet.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {posts.map((post: Post) => (
              <div
                key={post._id}
                className="group border-2 border-brand-coffee/40 rounded-lg p-6 bg-background shadow-sm hover:shadow-lg hover:border-brand-coffee hover:-translate-y-1 transition-all duration-200 flex flex-col"
              >
                <h3 className="text-xl font-bold text-primary mb-2 line-clamp-2 group-hover:text-brand-maroon transition-colors duration-200">
                  {post.title}
                </h3>

                <p className="text-coffee mb-4 line-clamp-3 flex-grow">
                  {post.body}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {post.tags.map((tag: string) => (
                    <Link
                      key={tag}
                      href={`/tags/${encodeURIComponent(tag)}`}
                      className="bg-brand-tan/70 text-primary text-xs px-3 py-1.5 rounded-full font-semibold hover:bg-brand-tan transition-colors duration-200"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-brand-coffee/20">
                  <div className="text-sm text-coffee flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <HeartIcon />
                      {post.likeCount}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MessageIcon />
                      {post.commentCount}
                    </span>
                  </div>

                  <Link
                    href={`/blog/${post._id}`}
                    className="group/link inline-flex items-center gap-1.5 text-primary font-semibold hover:text-brand-maroon transition-colors duration-200"
                  >
                    Read more
                    <ArrowRightIcon />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-10">
              {page > 1 && (
                <Link
                  href={`/authors/${author._id}?page=${page - 1}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-brand-coffee/40 text-coffee font-semibold hover:border-brand-coffee hover:bg-brand-tan/30 transition-all duration-200"
                >
                  <ArrowLeftIcon />
                  Previous
                </Link>
              )}

              <span className="text-sm text-coffee font-medium">
                Page {page} of {totalPages}
              </span>

              {page < totalPages && (
                <Link
                  href={`/authors/${author._id}?page=${page + 1}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-brand-coffee/40 text-coffee font-semibold hover:border-brand-coffee hover:bg-brand-tan/30 transition-all duration-200"
                >
                  Next
                  <ArrowRightIcon />
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
