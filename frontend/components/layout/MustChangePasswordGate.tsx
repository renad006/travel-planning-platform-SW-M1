"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

const ALLOWED = "/change-password";

/** Sends users with a temporary password to the change-password screen from any page. */
export default function MustChangePasswordGate() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const mustChange = !loading && !!user?.mustChangePassword;

  useEffect(() => {
    if (mustChange && pathname !== ALLOWED) {
      router.replace(ALLOWED);
    }
  }, [mustChange, pathname, router]);

  return null;
}