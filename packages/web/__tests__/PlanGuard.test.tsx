import { render, screen } from "@testing-library/react";
import { PlanGuard } from "../src/components/ui/PlanGuard";
import { SessionContext } from "../src/lib/session";
import { Plan, Role } from "../src/types/auth";

function renderWithSession(plan: Plan, role: Role = "trader") {
  return render(
    <SessionContext.Provider
      value={{
        status: "authenticated",
        user: {
          id: "u1",
          email: "t@example.com",
          role,
          plan,
          entitlements: []
        },
        role,
        plan,
        entitlements: [],
        can: () => true
      }}
    >
      <PlanGuard require="pro">
        <div>content</div>
      </PlanGuard>
    </SessionContext.Provider>
  );
}

describe("PlanGuard", () => {
  it("shows upgrade CTA when plan insufficient", () => {
    renderWithSession("free");
    expect(screen.getByText(/requires pro plan/i)).toBeInTheDocument();
  });

  it("renders children when plan meets requirement", () => {
    renderWithSession("pro");
    expect(screen.getByText("content")).toBeInTheDocument();
  });
});

