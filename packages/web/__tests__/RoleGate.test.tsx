import { render, screen } from "@testing-library/react";
import { RoleGate } from "../src/components/RoleGate";
import { ReactNode } from "react";
import { SessionContext } from "../src/lib/session";

function Wrapper({ children, value }: { children: ReactNode; value: any }) {
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

describe("RoleGate", () => {
  const baseSession = {
    status: "authenticated",
    user: { id: "1", email: "t@test", role: "admin", plan: "pro", entitlements: [] },
    role: "admin",
    plan: "pro",
    entitlements: [],
    can: () => true
  };

  it("shows children when role allowed", () => {
    render(
      <Wrapper value={baseSession}>
        <RoleGate allow={["admin"]}>
          <div>allowed</div>
        </RoleGate>
      </Wrapper>
    );
    expect(screen.getByText("allowed")).toBeInTheDocument();
  });

  it("blocks when role missing", () => {
    render(
      <Wrapper value={{ ...baseSession, role: "viewer" }}>
        <RoleGate allow={["admin"]}>
          <div>blocked</div>
        </RoleGate>
      </Wrapper>
    );
    expect(screen.queryByText("blocked")).not.toBeInTheDocument();
    expect(screen.getByText(/do not have permission/i)).toBeInTheDocument();
  });
});

