"use client";

import { DataTable, Column } from "../../../src/components/ui/DataTable";
import { StatusChip } from "../../../src/components/ui/StatusChip";
import { useSession } from "../../../src/lib/session";
import { PlanGuard } from "../../../src/components/ui/PlanGuard";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";

type Strategy = { name: string; status: string; updated: string; tags: string[] };

const rows: Strategy[] = [
  { name: "Mean Reversion", status: "ready", updated: "today", tags: ["equities", "swing"] },
  { name: "Momentum", status: "draft", updated: "yesterday", tags: ["intraday"] }
];

const cols: Column<Strategy>[] = [
  { key: "name", header: "Name", render: (r) => r.name },
  {
    key: "status",
    header: "Status",
    render: (r) => (
      <StatusChip
        label={r.status}
        tone={r.status === "ready" ? "success" : r.status === "draft" ? "info" : "warn"}
      />
    )
  },
  { key: "tags", header: "Tags", render: (r) => r.tags.join(", ") },
  { key: "updated", header: "Updated", render: (r) => r.updated },
  {
    key: "actions",
    header: "Actions",
    render: () => (
      <div className="flex gap-2">
        <button className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700">
          Edit
        </button>
        <PlanGuard require="pro">
          <div className="flex gap-2">
            <button className="rounded bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-500">
              Run
            </button>
            <button className="rounded border border-brand-500 px-3 py-2 text-xs font-semibold text-brand-100 hover:bg-brand-600/40">
              Backtest
            </button>
          </div>
        </PlanGuard>
      </div>
    )
  }
];

export default function StrategiesPage() {
  const { status } = useSession();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Strategies</h1>
        <button className="rounded bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-500">
          New strategy
        </button>
      </div>
      <div className="rounded border border-slate-800 bg-slate-950/60 p-4">
        <SectionHeading
          title="Library"
          subtitle={
            status === "loading" ? "Loading session..." : "Edit, run, and backtest strategies."
          }
          action={
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <input
                className="w-52 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100"
                placeholder="Search by name or tag"
              />
              <select className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100">
                <option>Status: any</option>
                <option>Draft</option>
                <option>Ready</option>
              </select>
            </div>
          }
        />
        <div className="mt-3">
          <DataTable data={rows} columns={cols} />
        </div>
      </div>
    </div>
  );
}

