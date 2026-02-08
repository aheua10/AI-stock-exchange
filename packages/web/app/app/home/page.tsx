import { MetricCard } from "../../../src/components/ui/MetricCard";
import { ChartPlaceholder } from "../../../src/components/ui/ChartPlaceholder";
import { DataTable, Column } from "../../../src/components/ui/DataTable";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";

type Position = { symbol: string; qty: number; avg: string; last: string; pnl: string };
type Fill = { time: string; symbol: string; side: string; qty: number; price: string };

const positions: Position[] = [
  { symbol: "AAPL", qty: 120, avg: "$182.10", last: "$184.02", pnl: "+$230" },
  { symbol: "MSFT", qty: 50, avg: "$315.00", last: "$320.10", pnl: "+$255" }
];

const fills: Fill[] = [
  { time: "09:35", symbol: "AAPL", side: "buy", qty: 50, price: "$182.00" },
  { time: "10:12", symbol: "MSFT", side: "sell", qty: 10, price: "$320.00" }
];

const posCols: Column<Position>[] = [
  { key: "symbol", header: "Symbol", render: (r) => r.symbol },
  { key: "qty", header: "Qty", render: (r) => r.qty },
  { key: "avg", header: "Avg", render: (r) => r.avg },
  { key: "last", header: "Last", render: (r) => r.last },
  { key: "pnl", header: "PnL", render: (r) => r.pnl }
];

const fillCols: Column<Fill>[] = [
  { key: "time", header: "Time", render: (r) => r.time },
  { key: "symbol", header: "Symbol", render: (r) => r.symbol },
  { key: "side", header: "Side", render: (r) => r.side },
  { key: "qty", header: "Qty", render: (r) => r.qty },
  { key: "price", header: "Price", render: (r) => r.price }
];

export default function TraderHomePage() {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Home</h1>

      <div className="grid gap-3 md:grid-cols-3">
        <MetricCard label="Balance" value="$250,000" hint="Buying power $180,000" />
        <MetricCard label="Day PnL" value="+$1,240" hint="+0.6%" />
        <MetricCard label="Open Positions" value="5" hint="2 risk alerts" />
      </div>

      <ChartPlaceholder title="PnL (7d)" />

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <SectionHeading title="Positions" subtitle="Exposure, avg price, and live PnL." />
          <DataTable data={positions} columns={posCols} />
        </div>
        <div className="space-y-2">
          <SectionHeading title="Recent fills" subtitle="Execution feed; link to orders for detail." />
          <DataTable data={fills} columns={fillCols} />
        </div>
      </div>
    </div>
  );
}

