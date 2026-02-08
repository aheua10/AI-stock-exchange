"use client";

import { useQuery } from "@tanstack/react-query";
import { createContext, ReactNode, useContext, useMemo } from "react";
import { apiRequest, getAuthToken } from "./apiClient";
import { AuthMeResponse, AuthUser, Plan, Role } from "../types/auth";

type SessionStatus = "loading" | "authenticated" | "unauthenticated";

type SessionValue = {
  status: SessionStatus;
  user: AuthUser | null;
  role: Role | null;
  plan: Plan | null;
  entitlements: AuthUser["entitlements"];
  can: (action: SessionAction) => boolean;
};

export type SessionAction = "run" | "backtest" | "order" | "view";

export const SessionContext = createContext<SessionValue | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const hasToken = !!getAuthToken();

  const query = useQuery<AuthUser | null>({
    queryKey: ["session"],
    enabled: hasToken,
    queryFn: async () => {
      // If somehow called without token, return null to avoid undefined warnings
      const token = getAuthToken();
      if (!token) return null;
      try {
        const res = await apiRequest<AuthMeResponse>("/auth/me");
        return res.user ?? null;
      } catch (err: any) {
        if (err?.status === 401) {
          return null;
        }
        console.error("session fetch failed", err);
        return null;
      }
    },
    staleTime: 60_000,
    initialData: hasToken ? undefined : null
  });

  const value = useMemo<SessionValue>(() => {
    const user = query.data ?? null;
    const plan = user?.plan ?? "free";
    const role = user?.role ?? "viewer";
    const status: SessionStatus =
      query.isLoading && hasToken
        ? "loading"
        : user
          ? "authenticated"
          : "unauthenticated";
    return {
      status,
      user,
      role,
      plan,
      entitlements: user?.entitlements ?? [],
      can: (action) => canPerform(plan, action)
    };
  }, [query.data, query.isLoading, hasToken]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}

function canPerform(plan: Plan, action: SessionAction) {
  const planLevel: Record<Plan, number> = { free: 0, pro: 1, enterprise: 2 };
  const required: Record<SessionAction, Plan> = {
    view: "free",
    run: "pro",
    backtest: "pro",
    order: "pro"
  };
  return planLevel[plan] >= planLevel[required[action]];
}

