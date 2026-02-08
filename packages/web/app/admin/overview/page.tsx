import { MetricCard } from "../../../src/components/ui/MetricCard";
import { StatusChip } from "../../../src/components/ui/StatusChip";
import { DataTable, Column } from "../../../src/components/ui/DataTable";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";

type ServiceRow = {
  name: string;
  status: "healthy" | "degraded" | "down";
  latency: string;
  errorRate: string;
};

type Incident = {
  sev: "P1" | "P2" | "P3";
  svc: string;
  title: string;
  time: string;
  status: "open" | "closed";
};

const services: ServiceRow[] = [
  { name: "Orchestrator", status: "healthy", latency: "120ms", errorRate: "0.1%" },
  { name: "Strategy", status: "healthy", latency: "95ms", errorRate: "0.2%" },
  { name: "Executor", status: "degraded", latency: "240ms", errorRate: "0.8%" },
  { name: "MarketData", status: "healthy", latency: "110ms", errorRate: "0.1%" },
  { name: "Portfolio", status: "healthy", latency: "130ms", errorRate: "0.2%" }
];

const incidents: Incident[] = [
  { sev: "P2", svc: "Executor", title: "Alpaca latency spike", time: "5m ago", status: "open" },
  { sev: "P3", svc: "Strategy", title: "Backtest queue delay", time: "25m ago", status: "open" }
];

const serviceColumns: Column<ServiceRow>[] = [
  { key: "name", header: "Service", render: (r) => r.name },
  {
    key: "status",
    header: "Status",
    render: (r) => (
      <StatusChip
        label={r.status}
        tone={r.status === "healthy" ? "success" : r.status === "degraded" ? "warn" : "danger"}
      />
    )
  },
  { key: "latency", header: "Latency p95", render: (r) => r.latency },
  { key: "errorRate", header: "Error rate", render: (r) => r.errorRate }
];

const incidentColumns: Column<Incident>[] = [
  { key: "sev", header: "Sev", render: (r) => r.sev },
  { key: "svc", header: "Service", render: (r) => r.svc },
  { key: "title", header: "Title", render: (r) => r.title },
  { key: "time", header: "When", render: (r) => r.time },
  { key: "status", header: "Status", render: (r) => r.status }
];

export default function AdminOverviewPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Overview</h1>
        <div className="text-xs text-slate-400">System health, incidents, breaker posture</div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <MetricCard label="Healthy services" value="4 / 5" hint="Executor degraded" />
        <MetricCard label="Open incidents" value="2" hint="P2: Alpaca latency spike" />
        <MetricCard label="Error rate" value="0.3%" hint="Last 15m" />
      </div>

      <section className="space-y-2">
        <SectionHeading
          title="Service health"
          subtitle="Status, p95 latency, error rate; breakers surfaced separately."
        />
        <DataTable data={services} columns={serviceColumns} />
      </section>

      <section className="space-y-2">
        <SectionHeading
          title="Incidents"
          subtitle="Current open incidents across executor/strategy/marketdata."
          action={
            <button className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700">
              View all
            </button>
          }
        />
        <DataTable data={incidents} columns={incidentColumns} empty="No active incidents" />
      </section>
    </div>
  );
}

