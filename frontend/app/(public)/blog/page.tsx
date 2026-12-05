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

  return (
<div className="relative isolate min-h-screen">
  {/* Refined travel-themed background */}
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
    viewBox="0 0 1440 1100"
    preserveAspectRatio="none"
    fill="none"
  >
    <defs>
      {/* Subtle route styling */}
      <linearGradient id="routeLeft" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#d5b893" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#617891" stopOpacity="0.45" />
      </linearGradient>

      <linearGradient id="routeRight" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#617891" stopOpacity="0.7" />
        <stop offset="100%" stopColor="#632024" stopOpacity="0.4" />
      </linearGradient>
    </defs>

    {/* Left-side flight routes */}
    <g strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M -20 190 C 90 115, 190 145, 175 270 S 65 405, 120 520"
        stroke="url(#routeLeft)"
        strokeWidth="2"
        strokeDasharray="3 9"
      />

      <path
        d="M -15 760 C 85 690, 205 725, 185 835 S 85 960, 135 1080"
        stroke="#617891"
        strokeWidth="1.8"
        strokeDasharray="3 9"
        opacity="0.55"
      />

      <path
        d="M 10 470 C 80 420, 145 440, 195 505"
        stroke="#6f4d38"
        strokeWidth="1.6"
        strokeDasharray="2 8"
        opacity="0.45"
      />
    </g>

    {/* Right-side flight routes */}
    <g strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M 1460 145 C 1340 105, 1245 175, 1275 285 S 1405 390, 1360 495"
        stroke="url(#routeRight)"
        strokeWidth="2"
        strokeDasharray="3 9"
      />

      <path
        d="M 1460 700 C 1350 625, 1235 690, 1265 810 S 1390 945, 1320 1080"
        stroke="#d5b893"
        strokeWidth="2"
        strokeDasharray="3 9"
        opacity="0.7"
      />

      <path
        d="M 1430 525 C 1360 480, 1295 500, 1250 555"
        stroke="#617891"
        strokeWidth="1.6"
        strokeDasharray="2 8"
        opacity="0.5"
      />
    </g>

    {/* Route markers */}
    <g>
      <circle cx="175" cy="270" r="5" fill="#faf6f0" stroke="#d5b893" strokeWidth="2" />
      <circle cx="120" cy="520" r="4" fill="#617891" />
      <circle cx="185" cy="835" r="5" fill="#faf6f0" stroke="#617891" strokeWidth="2" />

      <circle cx="1275" cy="285" r="5" fill="#faf6f0" stroke="#632024" strokeWidth="2" />
      <circle cx="1360" cy="495" r="4" fill="#6f4d38" />
      <circle cx="1265" cy="810" r="5" fill="#faf6f0" stroke="#d5b893" strokeWidth="2" />
    </g>

    {/* Detailed aircraft silhouettes */}
    <g transform="translate(115 325) rotate(38) scale(1.15)">
      <path
        d="M0 -25 L3 -21 L5 -5 L23 7 L23 11 L5 6 L4 20 L10 25 L10 28 L0 25 L-10 28 L-10 25 L-4 20 L-5 6 L-23 11 L-23 7 L-5 -5 L-3 -21 Z"
        fill="#25344f"
        opacity="0.85"
      />
    </g>

    <g transform="translate(1325 350) rotate(-38) scale(1.1)">
      <path
        d="M0 -25 L3 -21 L5 -5 L23 7 L23 11 L5 6 L4 20 L10 25 L10 28 L0 25 L-10 28 L-10 25 L-4 20 L-5 6 L-23 11 L-23 7 L-5 -5 L-3 -21 Z"
        fill="#632024"
        opacity="0.8"
      />
    </g>

    <g transform="translate(145 900) rotate(25) scale(0.9)">
      <path
        d="M0 -25 L3 -21 L5 -5 L23 7 L23 11 L5 6 L4 20 L10 25 L10 28 L0 25 L-10 28 L-10 25 L-4 20 L-5 6 L-23 11 L-23 7 L-5 -5 L-3 -21 Z"
        fill="#6f4d38"
        opacity="0.75"
      />
    </g>

    <g transform="translate(1300 865) rotate(-25) scale(1)">
      <path
        d="M0 -25 L3 -21 L5 -5 L23 7 L23 11 L5 6 L4 20 L10 25 L10 28 L0 25 L-10 28 L-10 25 L-4 20 L-5 6 L-23 11 L-23 7 L-5 -5 L-3 -21 Z"
        fill="#617891"
        opacity="0.85"
      />
    </g>

    {/* Small secondary aircraft */}
    <g transform="translate(220 570) rotate(65) scale(0.55)">
      <path
        d="M0 -25 L3 -21 L5 -5 L23 7 L23 11 L5 6 L4 20 L10 25 L10 28 L0 25 L-10 28 L-10 25 L-4 20 L-5 6 L-23 11 L-23 7 L-5 -5 L-3 -21 Z"
        fill="#d5b893"
        opacity="0.9"
      />
    </g>

    <g transform="translate(1225 575) rotate(-65) scale(0.55)">
      <path
        d="M0 -25 L3 -21 L5 -5 L23 7 L23 11 L5 6 L4 20 L10 25 L10 28 L0 25 L-10 28 L-10 25 L-4 20 L-5 6 L-23 11 L-23 7 L-5 -5 L-3 -21 Z"
        fill="#6f4d38"
        opacity="0.8"
      />
    </g>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         {data.items.map((post) => (
            <div 
              key={post._id} 
              // Added group, hover:-translate-y-1, and transition-all for the bounce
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
  </div>
  );
}