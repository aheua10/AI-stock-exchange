import { Plan, Role } from "../types/auth";

export type RouteMeta = {
  label: string;
  href: string;
  surface: "admin" | "app";
  roles: Role[];
  requirePlan?: Plan; // for nav badges or warnings; actions still gated in-page
};

export const adminRoutes: RouteMeta[] = [
  { label: "Overview", href: "/admin/overview", surface: "admin", roles: ["admin"] },
  { label: "Users", href: "/admin/users", surface: "admin", roles: ["admin"] },
  { label: "Payments", href: "/admin/payments", surface: "admin", roles: ["admin"] },
  { label: "Policies", href: "/admin/policies", surface: "admin", roles: ["admin"] },
  { label: "Services", href: "/admin/services", surface: "admin", roles: ["admin"] },
  { label: "Audit Logs", href: "/admin/audit", surface: "admin", roles: ["admin"] }
];

export const traderRoutes: RouteMeta[] = [
  { label: "Home", href: "/app/home", surface: "app", roles: ["trader", "viewer", "admin"] },
  { label: "Strategies", href: "/app/strategies", surface: "app", roles: ["trader", "viewer", "admin"] },
  { label: "Runs & Backtests", href: "/app/runs", surface: "app", roles: ["trader", "viewer", "admin"] },
  // orders actions are plan-gated; we note requirePlan for nav messaging if desired
  { label: "Orders", href: "/app/orders", surface: "app", roles: ["trader", "viewer", "admin"], requirePlan: "pro" },
  { label: "Market Data", href: "/app/market", surface: "app", roles: ["trader", "viewer", "admin"] },
  { label: "Portfolio", href: "/app/portfolio", surface: "app", roles: ["trader", "viewer", "admin"] },
  { label: "Settings", href: "/app/settings", surface: "app", roles: ["trader", "viewer", "admin"] }
];

export const allRoutes: RouteMeta[] = [...adminRoutes, ...traderRoutes];

