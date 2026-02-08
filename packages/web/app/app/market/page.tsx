import { ChartPlaceholder } from "../../../src/components/ui/ChartPlaceholder";
import { DataTable, Column } from "../../../src/components/ui/DataTable";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";

type Watch = { symbol: string; last: string; change: string };

const watchlist: Watch[] = [
  { symbol: "AAPL", last: "$184.02", change: "+0.4%" },
  { symbol: "MSFT", last: "$320.10", change: "+1.2%" },
  { symbol: "NVDA", last: "$460.50", change: "-0.6%" }
];

const cols: Column<Watch>[] = [
  { key: "symbol", header: "Symbol", render: (r) => r.symbol },
  { key: "last", header: "Last", render: (r) => r.last },
  { key: "change", header: "Change", render: (r) => r.change }
];

export default function MarketPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Market Data</h1>
      <div className="rounded border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-200 space-y-3">
        <SectionHeading title="Symbol lookup" subtitle="Quotes, candles, indicators." />
        <div className="flex flex-wrap gap-2">
          <input
            className="w-48 rounded border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
            placeholder="Search symbol (e.g., AAPL)"
          />
          <select className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100">
            <option>Timeframe: 1m</option>
            <option>5m</option>
            <option>1h</option>
            <option>1d</option>
          </select>
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <label className="flex items-center gap-1">
              <input type="checkbox" className="rounded border-slate-700 bg-slate-900 text-brand-500" />
              EMA
            </label>
            <label className="flex items-center gap-1">
              <input type="checkbox" className="rounded border-slate-700 bg-slate-900 text-brand-500" />
              RSI
            </label>
          </div>
          <button className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700">
            Fetch
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-2">
          <SectionHeading title="Watchlist" subtitle="Symbols with last/changes." />
          <DataTable data={watchlist} columns={cols} />
        </div>
        <div className="lg:col-span-2">
          <ChartPlaceholder title="Candles" height={320} />
        </div>
      </div>
    </div>
  );
}

