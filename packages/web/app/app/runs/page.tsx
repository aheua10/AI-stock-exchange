import { DataTable, Column } from "../../../src/components/ui/DataTable";
import { StatusChip } from "../../../src/components/ui/StatusChip";
import { ChartPlaceholder } from "../../../src/components/ui/ChartPlaceholder";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";

type Run = {
  name: string;
  type: "run" | "backtest";
  status: string;
  started: string;
  metric: string;
};

const rows: Run[] = [
  { name: "Mean Reversion 10/10", type: "run", status: "running", started: "2m ago", metric: "—" },
  { name: "Momentum BT 1d", type: "backtest", status: "done", started: "1h ago", metric: "Sharpe 1.4" }
];

const cols: Column<Run>[] = [
  { key: "name", header: "Name", render: (r) => r.name },
  { key: "type", header: "Type", render: (r) => r.type },
  {
    key: "status",
    header: "Status",
    render: (r) => (
      <StatusChip
        label={r.status}
        tone={r.status === "done" ? "success" : r.status === "running" ? "info" : "warn"}
      />
    )
  },
  { key: "started", header: "Started", render: (r) => r.started },
  { key: "metric", header: "Metric", render: (r) => r.metric },
  {
    key: "actions",
    header: "Actions",
    render: () => (
      <button className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700">
        View
      </button>
    )
  }
];

export default function RunsPage() {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Runs &amp; Backtests</h1>
      <div className="rounded border border-slate-800 bg-slate-950/60 p-4">
        <SectionHeading
          title="History"
          subtitle="Queued, running, done; backtests show key metrics."
          action={
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <select className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100">
                <option>Type: all</option>
                <option>Runs</option>
                <option>Backtests</option>
              </select>
              <select className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100">
                <option>Status: any</option>
                <option>Queued</option>
                <option>Running</option>
                <option>Done</option>
                <option>Error</option>
              </select>
            </div>
          }
        />
        <div className="mt-3">
          <DataTable data={rows} columns={cols} />
        </div>
      </div>

      <ChartPlaceholder title="Equity / Drawdown" />
    </div>
  );
}

