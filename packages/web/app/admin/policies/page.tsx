import { DataTable, Column } from "../../../src/components/ui/DataTable";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";

type Policy = { name: string; type: string; value: string; updated: string };
type Change = { version: string; actor: string; time: string; summary: string };

const rows: Policy[] = [
  { name: "maxOrdersPerMin", type: "rate", value: "60", updated: "today" },
  { name: "maxOrderNotional", type: "risk", value: "$25,000", updated: "today" },
  { name: "feature.backtest", type: "flag", value: "on", updated: "yesterday" }
];

const changes: Change[] = [
  { version: "v12", actor: "ada", time: "10m ago", summary: "Raised maxOrdersPerMin to 60" },
  { version: "v11", actor: "grace", time: "2h ago", summary: "Enabled feature.backtest" }
];

const cols: Column<Policy>[] = [
  { key: "name", header: "Name", render: (r) => r.name },
  { key: "type", header: "Type", render: (r) => r.type },
  { key: "value", header: "Value", render: (r) => r.value },
  { key: "updated", header: "Updated", render: (r) => r.updated },
  {
    key: "actions",
    header: "Actions",
    render: () => (
      <button className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700">
        Edit
      </button>
    )
  }
];

export default function AdminPoliciesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Policies</h1>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-2">
          <SectionHeading
            title="Rate/risk/flags"
            subtitle="Edits should be versioned and audited; breakers are handled in Services."
            action={
              <button className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700">
                New policy
              </button>
            }
          />
          <DataTable data={rows} columns={cols} />
        </div>
        <div className="space-y-2 rounded border border-slate-800 bg-slate-950/60 p-3">
          <SectionHeading title="Change log" subtitle="Latest updates with actor/time/diff." />
          <ul className="divide-y divide-slate-800 text-sm text-slate-200">
            {changes.map((c) => (
              <li key={c.version} className="py-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{c.version}</span>
                  <span className="text-xs text-slate-400">{c.time}</span>
                </div>
                <div className="text-xs text-slate-400">{c.actor}</div>
                <div className="text-sm text-slate-200">{c.summary}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

