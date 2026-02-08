import { render, screen } from "@testing-library/react";
import { SideNav } from "../src/components/SideNav";
import { SessionContext } from "../src/lib/session";
import { NavItem } from "../src/config/nav";

jest.mock("next/navigation", () => ({
  usePathname: () => "/app/orders"
}));

const items: NavItem[] = [
  { label: "Home", href: "/app/home", roles: ["trader", "viewer", "admin"], surface: "app" },
  {
    label: "Orders",
    href: "/app/orders",
    roles: ["trader", "viewer", "admin"],
    requirePlan: "pro",
    surface: "app"
  }
];

const sessionValue = {
  status: "authenticated" as const,
  user: {
    id: "u1",
    email: "t@example.com",
    role: "trader" as const,
    plan: "free" as const,
    entitlements: []
  },
  role: "trader" as const,
  plan: "free" as const,
  entitlements: [],
  can: () => false
};

describe("SideNav", () => {
  it("shows plan hint for items requiring higher plan", () => {
    render(
      <SessionContext.Provider value={sessionValue}>
        <SideNav items={items} role="trader" />
      </SessionContext.Provider>
    );

    expect(screen.getByText("Orders")).toBeInTheDocument();
    expect(screen.getByText(/pro/i)).toBeInTheDocument();
  });
});

