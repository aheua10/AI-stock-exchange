import { StatusChip } from "../../../src/components/ui/StatusChip";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";

const services = [
  { name: "Orchestrator", status: "healthy", latency: "120ms", breaker: "closed" },
  { name: "Strategy", status: "healthy", latency: "95ms", breaker: "closed" },
  { name: "Executor", status: "degraded", latency: "240ms", breaker: "closed" },
  { name: "MarketData", status: "healthy", latency: "110ms", breaker: "closed" },
  { name: "Portfolio", status: "healthy", latency: "130ms", breaker: "closed" }
];

export default function AdminServicesPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Services</h1>
        <div className="text-xs text-slate-400">Status, latency, breaker posture per service</div>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {services.map((svc) => (
          <div
            key={svc.name}
            className="rounded border border-slate-800 bg-slate-950/60 p-4 shadow-inner"
          >
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold text-white">{svc.name}</div>
              <StatusChip
                label={svc.status}
                tone={svc.status === "healthy" ? "success" : svc.status === "degraded" ? "warn" : "danger"}
              />
            </div>
            <div className="mt-2 text-sm text-slate-300">Latency p95: {svc.latency}</div>
            <div className="mt-1 text-sm text-slate-300">Breaker: {svc.breaker}</div>
            <div className="mt-2 text-xs text-slate-500">
              Health probe: /health/{svc.name.toLowerCase()}
            </div>
            <div className="mt-3 flex gap-2">
              <button className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700">
                View logs
              </button>
              <button className="rounded border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-800">
                Toggle breaker
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded border border-slate-800 bg-slate-950/60 p-4">
        <SectionHeading
          title="Recent health events"
          subtitle="Captures flips between healthy/degraded/down and breaker actions."
        />
        <ul className="mt-3 divide-y divide-slate-800 text-sm text-slate-200">
          <li className="py-2 flex items-center justify-between">
            <span>Executor degraded → healthy</span>
            <span className="text-xs text-slate-400">5m ago</span>
          </li>
          <li className="py-2 flex items-center justify-between">
            <span>Breaker toggled off for MarketData</span>
            <span className="text-xs text-slate-400">18m ago</span>
          </li>
        </ul>
      </div>
    </div>
  );
}

