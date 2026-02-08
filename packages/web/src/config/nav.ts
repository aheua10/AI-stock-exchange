import { adminRoutes, traderRoutes, RouteMeta } from "../lib/routes";

// Nav items are derived from the central route metadata so roles and plan hints stay in sync.
export type NavItem = RouteMeta;

export const adminNav: NavItem[] = adminRoutes;
export const traderNav: NavItem[] = traderRoutes;

