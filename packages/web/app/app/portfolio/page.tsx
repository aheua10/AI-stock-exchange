import { DataTable, Column } from "../../../src/components/ui/DataTable";
import { StatusChip } from "../../../src/components/ui/StatusChip";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";

type Account = { broker: string; status: string; equity: string };
type Position = { symbol: string; qty: number; avg: string; last: string; pnl: string };
type Fill = { time: string; symbol: string; side: string; qty: number; price: string };

const accounts: Account[] = [
  { broker: "Alpaca", status: "connected", equity: "$250,000" },
  { broker: "Paper", status: "connected", equity: "$50,000" }
];

const positions: Position[] = [
  { symbol: "AAPL", qty: 120, avg: "$182.10", last: "$184.02", pnl: "+$230" },
  { symbol: "MSFT", qty: 50, avg: "$315.00", last: "$320.10", pnl: "+$255" }
];

const accountCols: Column<Account>[] = [
  { key: "broker", header: "Broker", render: (r) => r.broker },
  {
    key: "status",
    header: "Status",
    render: (r) => (
      <StatusChip label={r.status} tone={r.status === "connected" ? "success" : "warn"} />
    )
  },
  { key: "equity", header: "Equity", render: (r) => r.equity }
];

const positionCols: Column<Position>[] = [
  { key: "symbol", header: "Symbol", render: (r) => r.symbol },
  { key: "qty", header: "Qty", render: (r) => r.qty },
  { key: "avg", header: "Avg", render: (r) => r.avg },
  { key: "last", header: "Last", render: (r) => r.last },
  { key: "pnl", header: "PnL", render: (r) => r.pnl }
];

const fills: Fill[] = [
  { time: "09:35", symbol: "AAPL", side: "buy", qty: 50, price: "$182.00" },
  { time: "10:12", symbol: "MSFT", side: "sell", qty: 10, price: "$320.00" }
];

const fillCols: Column<Fill>[] = [
  { key: "time", header: "Time", render: (r) => r.time },
  { key: "symbol", header: "Symbol", render: (r) => r.symbol },
  { key: "side", header: "Side", render: (r) => r.side },
  { key: "qty", header: "Qty", render: (r) => r.qty },
  { key: "price", header: "Price", render: (r) => r.price }
];

export default function PortfolioPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Portfolio</h1>

      <div className="space-y-2">
        <SectionHeading title="Accounts" subtitle="Broker connections and equity." />
        <DataTable data={accounts} columns={accountCols} />
      </div>

      <div className="space-y-2">
        <SectionHeading title="Positions" subtitle="Live exposure and PnL." />
        <DataTable data={positions} columns={positionCols} />
      </div>

      <div className="space-y-2">
        <SectionHeading title="Fills timeline" subtitle="Recent executions; tie to orders." />
        <DataTable data={fills} columns={fillCols} />
      </div>

      <div className="rounded border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-300">
        Ledger modal placeholder: cash movements, fees, transfers; export CSV.
      </div>
    </div>
  );
}

