import Link from 'next/link';
import { getPublicPosts } from '@/features/blog/api';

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

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; tag?: string; q?: string }>;
}) {
  const resolvedParams = await searchParams;
  const page = Number(resolvedParams.page) || 1;
  const tag = resolvedParams.tag;
  const q = resolvedParams.q;

  let data = null;
  let errorMsg = null;

  try {
    data = await getPublicPosts({ page, tag, q });
  } catch (error: unknown) {
    console.error("FETCH ERROR:", error);
    errorMsg = error instanceof Error ? error.message : "Unknown error";
  }

  if (errorMsg) {
    return (
      <div className="container mx-auto p-10 text-center text-brand-maroon font-mono bg-brand-maroon/10 border border-brand-maroon/20 rounded mt-10">
        <h2 className="text-xl font-bold mb-4">Failed to load posts</h2>
        <p>{errorMsg}</p>
      </div>
    );
  }

  if (!data || !data.items) {
    return <div className="p-10 text-center text-brand-steel">Data is in an unexpected format.</div>;
  }

    const totalPages = Math.ceil(data.total / data.limit);
  
  // Helper to build the query string preserving search and tag
  const buildQuery = (newPage: number) => {
    const params = new URLSearchParams();
    if (tag) params.set("tag", tag);
    if (q) params.set("q", q);
    params.set("page", newPage.toString());
    return params.toString();
  };

  return (
    <div className="relative isolate min-h-screen">
      {/* Refined travel-themed background */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
        fill="none"
      >
        <defs>
          <pattern
            id="blogFlightPattern"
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

              <g strokeLinecap="round" strokeLinejoin="round" strokeDasharray="3 9">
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

              <g>
                <circle cx="180" cy="260" r="4.5" fill="#faf6f0" stroke="#d5b893" strokeWidth="2" />
                <circle cx="130" cy="530" r="3.5" fill="#617891" />
                <circle cx="1280" cy="280" r="4.5" fill="#faf6f0" stroke="#617891" strokeWidth="2" />
                <circle cx="1350" cy="510" r="3.5" fill="#6f4d38" />
                <circle cx="190" cy="830" r="4.5" fill="#faf6f0" stroke="#617891" strokeWidth="2" />
                <circle cx="1270" cy="810" r="4.5" fill="#faf6f0" stroke="#d5b893" strokeWidth="2" />
              </g>

              <g color="#25344f" opacity="0.95">
                <g transform="scale(0.8)">
                  <use href="#detailed-plane" transform="rotate(90)" />
                  <animateMotion dur="34s" repeatCount="indefinite" rotate="auto" calcMode="paced">
                    <mpath href="#flight-route-1" />
                  </animateMotion>
                </g>
              </g>

              <g color="#6f4d38" opacity="0.9">
                <g transform="scale(0.7)">
                  <use href="#detailed-plane" transform="rotate(90)" />
                  <animateMotion dur="42s" begin="-17s" repeatCount="indefinite" rotate="auto" calcMode="paced">
                    <mpath href="#flight-route-2" />
                  </animateMotion>
                </g>
              </g>

              <g color="#617891" opacity="0.95">
                <g transform="scale(0.75)">
                  <use href="#detailed-plane" transform="rotate(90)" />
                  <animateMotion dur="39s" begin="-11s" repeatCount="indefinite" rotate="auto" calcMode="paced">
                    <mpath href="#flight-route-3" />
                  </animateMotion>
                </g>
              </g>

              <g color="#25344f" opacity="0.85">
                <g transform="scale(0.8)">
                  <use href="#detailed-plane" transform="rotate(90)" />
                  <animateMotion dur="46s" begin="-29s" repeatCount="indefinite" rotate="auto" calcMode="paced">
                    <mpath href="#flight-route-4" />
                  </animateMotion>
                </g>
              </g>

              <g color="#632024" opacity="0.85">
                <g transform="scale(0.65)">
                  <use href="#detailed-plane" transform="rotate(90)" />
                  <animateMotion dur="30s" begin="-9s" repeatCount="indefinite" rotate="auto" calcMode="paced">
                    <mpath href="#flight-route-5" />
                  </animateMotion>
                </g>
              </g>
            </svg>
          </pattern>
        </defs>

        <rect x="0" y="0" width="100%" height="100%" fill="url(#blogFlightPattern)" />
      </svg>

      {/* Actual blog content */}
      <div className="relative z-10 container mx-auto p-4 max-w-5xl">
        <h1 className="text-4xl font-bold text-brand-navy mb-8">Travel Blog</h1>

        <form className="mb-8 flex gap-2">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search posts..."
            className="border border-brand-steel/40 rounded-md p-2 w-full max-w-md focus:ring-2 focus:ring-brand-navy focus:border-transparent outline-none transition-all"
          />
          <button 
            type="submit" 
            className="bg-brand-tan text-brand-navy font-semibold px-6 py-2 rounded-md transition-all duration-200 hover:opacity-80 hover:scale-105 active:scale-95 shadow-sm"
          >
            Search
          </button>
        </form>

        {data.items.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-brand-steel/30 rounded-lg bg-background">
            <p className="text-brand-steel text-lg">No posts found. Try a different search!</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.items.map((post) => (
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

            {/* Pagination */}
            {totalPages > 1 && (
              <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-6 text-sm">
                {page > 1 && (
                  <Link
                    href={`/blog?${buildQuery(page - 1)}`}
                    className="group flex items-center gap-2 text-brand-navy font-semibold hover:text-brand-maroon transition-colors"
                  >
                    <span className="transition-transform duration-200 group-hover:-translate-x-1">←</span>
                    Previous
                  </Link>
                )}
                <span className="text-brand-steel font-medium">
                  Page {page} of {totalPages}
                </span>
                {page < totalPages && (
                  <Link
                    href={`/blog?${buildQuery(page + 1)}`}
                    className="group flex items-center gap-2 text-brand-navy font-semibold hover:text-brand-maroon transition-colors"
                  >
                    Next
                    <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}