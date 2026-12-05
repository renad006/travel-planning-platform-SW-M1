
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

function AuthorFlightBackground() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
      fill="none"
    >
      <defs>
        <pattern
          id="authorFlightPattern"
          patternUnits="userSpaceOnUse"
          width="100%"
          height="1100"
        >
          <svg
            x="0"
            y="0"
            width="100%"
            height="1100"
            viewBox="0 0 1440 1100"
            preserveAspectRatio="none"
            fill="none"
          >
            <defs>
              <linearGradient id="flightRouteA" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#d5b893" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#617891" stopOpacity="0.5" />
              </linearGradient>

              <linearGradient id="flightRouteB" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#617891" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#6f4d38" stopOpacity="0.45" />
              </linearGradient>

              <g id="detailed-plane">
                <path
                  d="M0 -32
                     C3 -29 4 -23 4.5 -16
                     L5.5 -5
                     L27 8
                     L27 12
                     L5 5
                     L4 20
                     L11 27
                     L11 30
                     L0 27
                     L-11 30
                     L-11 27
                     L-4 20
                     L-5 5
                     L-27 12
                     L-27 8
                     L-5.5 -5
                     L-4.5 -16
                     C-4 -23 -3 -29 0 -32 Z"
                  fill="currentColor"
                />

                <path
                  d="M0 -25 C2 -21 2.5 -16 2.5 -12 L-2.5 -12 C-2.5 -16 -2 -21 0 -25 Z"
                  fill="#faf6f0"
                  opacity="0.75"
                />

                <path
                  d="M-5 -4 L-23 8 M5 -4 L23 8"
                  stroke="#faf6f0"
                  strokeWidth="0.8"
                  opacity="0.6"
                />

                <path
                  d="M-3 20 L3 20"
                  stroke="#faf6f0"
                  strokeWidth="0.8"
                  opacity="0.65"
                />
              </g>
            </defs>

            {/* Static flight routes */}
            <g
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="3 9"
            >
              <path
                id="flight-route-1"
                d="M -30 180 C 80 100, 190 130, 180 260 S 75 390, 130 530"
                stroke="url(#flightRouteA)"
                strokeWidth="2"
              />

              <path
                id="flight-route-2"
                d="M 1470 130 C 1340 80, 1240 165, 1280 280 S 1400 390, 1350 510"
                stroke="url(#flightRouteB)"
                strokeWidth="2"
              />

              <path
                id="flight-route-3"
                d="M -30 730 C 80 660, 200 700, 190 830 S 80 970, 140 1120"
                stroke="url(#flightRouteB)"
                strokeWidth="1.8"
              />

              <path
                id="flight-route-4"
                d="M 1470 680 C 1360 620, 1230 690, 1270 810 S 1390 960, 1320 1120"
                stroke="url(#flightRouteA)"
                strokeWidth="2"
              />

              <path
                id="flight-route-5"
                d="M 20 470 C 100 420, 170 450, 230 510"
                stroke="#d5b893"
                strokeOpacity="0.55"
                strokeWidth="1.7"
              />
            </g>

            {/* Destination markers */}
            <g>
              <circle cx="180" cy="260" r="4.5" fill="#faf6f0" stroke="#d5b893" strokeWidth="2" />
              <circle cx="130" cy="530" r="3.5" fill="#617891" />
              <circle cx="1280" cy="280" r="4.5" fill="#faf6f0" stroke="#617891" strokeWidth="2" />
              <circle cx="1350" cy="510" r="3.5" fill="#6f4d38" />
              <circle cx="190" cy="830" r="4.5" fill="#faf6f0" stroke="#617891" strokeWidth="2" />
              <circle cx="1270" cy="810" r="4.5" fill="#faf6f0" stroke="#d5b893" strokeWidth="2" />
            </g>

            {/* Plane 1 */}
            <g color="#25344f" opacity="0.95">
              <g transform="scale(0.8)">
                <use href="#detailed-plane" transform="rotate(90)" />
                <animateMotion
                  dur="34s"
                  repeatCount="indefinite"
                  rotate="auto"
                  calcMode="paced"
                >
                  <mpath href="#flight-route-1" />
                </animateMotion>
              </g>
            </g>

            {/* Plane 2 */}
            <g color="#6f4d38" opacity="0.9">
              <g transform="scale(0.7)">
                <use href="#detailed-plane" transform="rotate(90)" />
                <animateMotion
                  dur="42s"
                  begin="-17s"
                  repeatCount="indefinite"
                  rotate="auto"
                  calcMode="paced"
                >
                  <mpath href="#flight-route-2" />
                </animateMotion>
              </g>
            </g>

            {/* Plane 3 */}
            <g color="#617891" opacity="0.95">
              <g transform="scale(0.75)">
                <use href="#detailed-plane" transform="rotate(90)" />
                <animateMotion
                  dur="39s"
                  begin="-11s"
                  repeatCount="indefinite"
                  rotate="auto"
                  calcMode="paced"
                >
                  <mpath href="#flight-route-3" />
                </animateMotion>
              </g>
            </g>

            {/* Plane 4 */}
            <g color="#25344f" opacity="0.85">
              <g transform="scale(0.8)">
                <use href="#detailed-plane" transform="rotate(90)" />
                <animateMotion
                  dur="46s"
                  begin="-29s"
                  repeatCount="indefinite"
                  rotate="auto"
                  calcMode="paced"
                >
                  <mpath href="#flight-route-4" />
                </animateMotion>
              </g>
            </g>

            {/* Plane 5 */}
            <g color="#632024" opacity="0.85">
              <g transform="scale(0.65)">
                <use href="#detailed-plane" transform="rotate(90)" />
                <animateMotion
                  dur="30s"
                  begin="-9s"
                  repeatCount="indefinite"
                  rotate="auto"
                  calcMode="paced"
                >
                  <mpath href="#flight-route-5" />
                </animateMotion>
              </g>
            </g>
          </svg>
        </pattern>
      </defs>

      <rect
        x="0"
        y="0"
        width="100%"
        height="100%"
        fill="url(#authorFlightPattern)"
      />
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
    <div className="relative isolate min-h-screen">
      <AuthorFlightBackground />

      <div className="relative z-10 container mx-auto p-4 max-w-5xl mt-8">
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
    </div>
  );
}
