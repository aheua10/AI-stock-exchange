"use client";

import { ReactNode, useEffect } from "react";
import { Role } from "../types/auth";
import { useSession } from "../lib/session";
import { getAuthToken } from "../lib/apiClient";

type Props = {
  allow: Role[];
  children: ReactNode;
};

export function RoleGate({ allow, children }: Props) {
  const { status, role } = useSession();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (process.env.JEST_WORKER_ID) return; // avoid redirects in tests
    const path = window.location.pathname || "/";
    const isAuthPath = path.startsWith("/login") || path.startsWith("/signup");
    const hasToken = !!getAuthToken();
    if (status === "unauthenticated" && !isAuthPath && !hasToken) {
      const next = `?next=${encodeURIComponent(path)}`;
      window.location.href = `/login${next}`;
    }
  }, [status]);

  // While loading, render children to avoid hydration mismatch (SSR vs client).
  if (status === "loading") {
    return <>{children}</>;
  }

  if (role && allow.includes(role)) {
    return <>{children}</>;
  }

  return (
    <div className="rounded border border-amber-600 bg-amber-900/30 p-4 text-amber-100">
      You do not have permission to view this area.
    </div>
  );
}

