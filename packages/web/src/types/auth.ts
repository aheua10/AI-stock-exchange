export type Role = "admin" | "trader" | "viewer";
export type Plan = "free" | "pro" | "enterprise";

export type Entitlement = {
  plan: Plan;
  active: boolean;
  updatedAt?: string;
};

export type AuthUser = {
  id: string;
  email: string;
  role: Role;
  plan: Plan;
  entitlements: Entitlement[];
};

export type AuthMeResponse = {
  user: AuthUser;
};

