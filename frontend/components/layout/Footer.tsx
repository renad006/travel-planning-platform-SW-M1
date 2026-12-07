"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";

const EXPLORE = [
  { href: "/flights", label: "Flights" },
  { href: "/hotels", label: "Hotels" },
  { href: "/itineraries", label: "Itineraries" },
  { href: "/blog", label: "Blog" },
];


function Column({
  title,
  items,
  isAuthColumn = false,
}: {
  title: string;
  items: { href: string; label: string }[];
  isAuthColumn?: boolean; 
}) 
{ const { logout } = useAuth();
  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-widest text-brand-tan">
        {title}
      </p>
      <ul className="mt-4 space-y-2.5 text-sm">
        {items.map((l) => (
          <li key={l.href}>
               {/* ADD THIS IF/ELSE BLOCK */}
            {isAuthColumn && l.href === "/logout" ? (
              <button
                onClick={() => logout()} // We need to get logout from useAuth
                className="text-primary-foreground/90 transition-colors hover:text-brand-tan"
              >
                {l.label}
              </button>
            ) : (
              <Link
              href={l.href}
              className="text-primary-foreground/90 transition-colors hover:text-brand-tan"
            >
              {l.label}
            </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { user, loading } = useAuth();
   // Dynamically set the Account links based on login status
  const accountLinks = loading
    ? []
    : user
      ? [
          { href: "/profile", label: "Profile" },
          { href: "/my/posts", label: "My Posts" },
          { href: "/favourites", label: "Favourites" },
          { href: "/logout", label: "Log out" },
        ]
      : [
          { href: "/login", label: "Log in" },
          { href: "/register", label: "Sign up" },
        ];

  return (
    <footer className="mt-auto bg-brand-coffee text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-xl font-bold">
            Travel<span className="text-brand-tan">Platform</span>
          </p>
          <p className="mt-3 max-w-xs text-sm text-primary-foreground/85">
            Plan, book and share your trips: flights, hotels, itineraries and
            travel stories.
          </p>
        </div>
        <Column title="Explore" items={EXPLORE} />
          <Column title="Account" items={accountLinks} isAuthColumn={true} />
      </div>
      <div className="bg-brand-maroon py-3 text-center text-xs font-medium">
        © {new Date().getFullYear()} Travel Platform. GIU Software Project I.
      </div>
    </footer>
  );
}