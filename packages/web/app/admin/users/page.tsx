"use client";

import clsx from "clsx";
import { useMemo, useState } from "react";
import { DataTable, Column } from "../../../src/components/ui/DataTable";
import { StatusChip } from "../../../src/components/ui/StatusChip";
import { Drawer } from "../../../src/components/ui/Drawer";
import { ConfirmDialog } from "../../../src/components/ui/ConfirmDialog";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";

type UserRow = {
  name: string;
  email: string;
  role: string;
  plan: string;
  active: boolean;
  updated: string;
};

const rows: UserRow[] = [
  { name: "Ada Lovelace", email: "ada@example.com", role: "admin", plan: "enterprise", active: true, updated: "today" },
  { name: "Grace Hopper", email: "grace@example.com", role: "trader", plan: "pro", active: true, updated: "today" },
  { name: "Alan Turing", email: "alan@example.com", role: "viewer", plan: "free", active: false, updated: "yesterday" }
];

const cols: Column<UserRow>[] = [
  { key: "name", header: "User", render: (r) => r.name },
  { key: "email", header: "Email", render: (r) => r.email },
  { key: "role", header: "Role", render: (r) => r.role },
  { key: "plan", header: "Plan", render: (r) => r.plan },
  {
    key: "active",
    header: "Active",
    render: (r) => <StatusChip label={r.active ? "active" : "inactive"} tone={r.active ? "success" : "warn"} />
  },
  { key: "updated", header: "Updated", render: (r) => r.updated },
  {
    key: "actions",
    header: "Actions",
    render: () => (
      <span className="text-slate-400">—</span>
    )
  }
];

export default function AdminUsersPage() {
  const [selected, setSelected] = useState<UserRow | null>(null);
  const [pendingPlan, setPendingPlan] = useState<UserRow["plan"]>("pro");
  const [active, setActive] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const tableColumns = useMemo<Column<UserRow>[]>(() => {
    return cols.map((col) =>
      col.key === "actions"
        ? {
            ...col,
            render: (r) => (
              <button
                className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700"
                onClick={() => {
                  setSelected(r);
                  setPendingPlan(r.plan as UserRow["plan"]);
                  setActive(r.active);
                }}
              >
                Set plan
              </button>
            )
          }
        : col
    );
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Users</h1>
        <div className="text-xs text-slate-400">Search, filter, and override entitlements</div>
      </div>

      <div className="rounded border border-slate-800 bg-slate-950/60 p-4">
        <SectionHeading
          title="Directory"
          subtitle="Search, filter by role/plan, open drawer to override entitlements."
        />
        <div className="mt-3">
          <DataTable data={rows} columns={tableColumns} />
        </div>
      </div>

      <Drawer
        open={!!selected}
        title={selected?.name}
        description={selected?.email}
        onClose={() => setSelected(null)}
        footer={
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs text-slate-400">Audit: entitlement.override will be logged.</div>
            <button
              onClick={() => setConfirmOpen(true)}
              className="rounded bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-500"
            >
              Save
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <div>
            <div className="text-xs uppercase tracking-wide text-slate-500">Role</div>
            <div className="text-sm text-slate-200">{selected?.role}</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wide text-slate-500">Plan</div>
            <div className="flex gap-2">
              {(["free", "pro", "enterprise"] as const).map((plan) => (
                <button
                  key={plan}
                  onClick={() => setPendingPlan(plan)}
                  className={clsx(
                    "rounded border px-3 py-2 text-sm",
                    pendingPlan === plan
                      ? "border-brand-500 bg-brand-900/40 text-white"
                      : "border-slate-700 bg-slate-900 text-slate-200"
                  )}
                >
                  {plan}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="active"
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-brand-500"
            />
            <label htmlFor="active" className="text-sm text-slate-200">
              Active entitlement
            </label>
          </div>
          <div className="text-xs text-slate-400">
            Changes will emit `entitlement.updated` and write an audit log entry.
          </div>
        </div>
      </Drawer>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm plan change"
        description={`Set ${selected?.name} to ${pendingPlan} (${active ? "active" : "inactive"})?`}
        confirmLabel="Update plan"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          setSelected(null);
        }}
      />
    </div>
  );
}

