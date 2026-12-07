import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-background px-4">
      <div className="text-center max-w-md">
        
        {/* Custom SVG Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 bg-brand-tan/20 rounded-full flex items-center justify-center">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="48" 
              height="48" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="text-brand-maroon"
            >
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.3-4.3"/>
              <path d="M11 8v5"/>
              <path d="M11 16h.01"/>
            </svg>
          </div>
        </div>

        <h1 className="text-6xl font-bold text-brand-navy mb-4">404</h1>
        <h2 className="text-2xl font-bold text-brand-coffee mb-4">Page Not Found</h2>
        <p className="text-brand-steel mb-8">
          Oops! We couldn't find the page you're looking for. It might have been moved or deleted.
        </p>

        <Link 
          href="/" 
          className="inline-flex items-center justify-center bg-brand-navy text-background font-semibold px-8 py-3 rounded-md transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 shadow-md hover:shadow-lg"
        >
          Return to Home
        </Link>
        
      </div>
    </div>
  );
}