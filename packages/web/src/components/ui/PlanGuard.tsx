"use client";

import { ReactNode, useEffect } from "react";
import { SessionAction, useSession } from "../../lib/session";
import { getAuthToken } from "../../lib/apiClient";
import { Plan } from "../../types/auth";
import { UpgradeCTA } from "./UpgradeCTA";

type Props = {
  require: Plan;
  action?: SessionAction; // optional hint for messaging/telemetry
  children: ReactNode;
};

export function PlanGuard({ require, action = "run", children }: Props) {
  const { plan, status } = useSession();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (process.env.JEST_WORKER_ID) return;
    const path = window.location.pathname || "/";
    const isAuthPath = path.startsWith("/login") || path.startsWith("/signup");
    const hasToken = !!getAuthToken();
    if (status === "unauthenticated" && !isAuthPath && !hasToken) {
      const next = `?next=${encodeURIComponent(path)}`;
      window.location.href = `/login${next}`;
    }
  }, [status]);

  if (status === "loading") {
    return <>{children}</>; // avoid hydration mismatch
  }

  if (!plan || !meetsPlan(plan, require)) {
    return <UpgradeCTA message={`Requires ${require} plan`} />;
  }

  return <>{children}</>;
}

function meetsPlan(current: Plan, required: Plan) {
  const level: Record<Plan, number> = { free: 0, pro: 1, enterprise: 2 };
  return level[current] >= level[required];
}

