"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service in a real app
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-background px-4">
      <div className="text-center max-w-md">
        
        {/* Custom SVG Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 bg-brand-maroon/10 rounded-full flex items-center justify-center">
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
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
              <path d="M12 9v4"/>
              <path d="M12 17h.01"/>
            </svg>
          </div>
        </div>

        <h1 className="text-4xl font-bold text-brand-navy mb-4">Something went wrong</h1>
        <p className="text-brand-coffee mb-8">
          An unexpected error occurred. Our team has been notified. Please try again.
        </p>

        <div className="flex justify-center gap-4">
          <button 
            onClick={() => reset()}
            className="inline-flex items-center justify-center bg-brand-navy text-background font-semibold px-8 py-3 rounded-md transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 shadow-md"
          >
            Try Again
          </button>
          <Link 
            href="/" 
            className="inline-flex items-center justify-center border-2 border-brand-steel text-brand-steel font-semibold px-8 py-3 rounded-md transition-all duration-200 hover:bg-brand-steel hover:text-background"
          >
            Go Home
          </Link>
        </div>
        
      </div>
    </div>
  );
}