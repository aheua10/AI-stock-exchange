"use client";

import { ReactNode } from "react";
import { Header } from "../../src/components/Header";
import { SideNav } from "../../src/components/SideNav";
import { adminNav } from "../../src/config/nav";
import { useSession } from "../../src/lib/session";
import { SessionSummary } from "../../src/components/SessionSummary";
import { RoleGate } from "../../src/components/RoleGate";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { role } = useSession();
  const resolvedRole = role ?? "viewer";

  return (
    <div className="flex min-h-screen flex-col">
      <Header title="Admin Console" rightSlot={<SessionSummary />} />
      <div className="flex flex-1">
        <SideNav items={adminNav} role={resolvedRole} />
        <main className="flex-1 bg-slate-900/60 p-6 text-slate-100">
          <RoleGate allow={["admin"]}>{children}</RoleGate>
        </main>
      </div>
    </div>
  );
}

