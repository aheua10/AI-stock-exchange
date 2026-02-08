import { DataTable, Column } from "../../../src/components/ui/DataTable";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";

type Audit = { time: string; actor: string; action: string; resource: string; result: string };

const rows: Audit[] = [
  { time: "2024-10-10 12:01", actor: "ada", action: "entitlement.override", resource: "user:grace", result: "ok" },
  { time: "2024-10-10 11:32", actor: "grace", action: "order.place", resource: "order:abc123", result: "ok" },
  { time: "2024-10-10 11:20", actor: "alan", action: "auth.login", resource: "self", result: "fail" }
];

const cols: Column<Audit>[] = [
  { key: "time", header: "Time", render: (r) => r.time },
  { key: "actor", header: "Actor", render: (r) => r.actor },
  { key: "action", header: "Action", render: (r) => r.action },
  { key: "resource", header: "Resource", render: (r) => r.resource },
  { key: "result", header: "Result", render: (r) => r.result }
];

export default function AdminAuditPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Audit Logs</h1>
      <div className="rounded border border-slate-800 bg-slate-950/60 p-4">
        <SectionHeading
          title="Events"
          subtitle="Filter by actor, resource, action, or date range; correlate with service logs."
          action={
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <input
                className="w-48 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100"
                placeholder="Search actor/resource/action"
              />
              <button className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700">
                Export CSV
              </button>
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

