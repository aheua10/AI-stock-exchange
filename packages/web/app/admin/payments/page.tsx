import { DataTable, Column } from "../../../src/components/ui/DataTable";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";
import { StatusChip } from "../../../src/components/ui/StatusChip";

type Subscription = { user: string; plan: string; status: string; renews: string; updated: string };
type Invoice = { user: string; amount: string; status: string; date: string };
type Event = { id: string; type: string; created: string };

const subs: Subscription[] = [
  { user: "Ada", plan: "enterprise", status: "active", renews: "2024-12-10", updated: "today" },
  { user: "Grace", plan: "pro", status: "past_due", renews: "2024-11-02", updated: "yesterday" }
];

const invoices: Invoice[] = [
  { user: "Ada", amount: "$199", status: "paid", date: "2024-10-10" },
  { user: "Grace", amount: "$79", status: "open", date: "2024-10-12" }
];

const events: Event[] = [
  { id: "evt_123", type: "invoice.payment_succeeded", created: "2m ago" },
  { id: "evt_124", type: "customer.subscription.updated", created: "10m ago" }
];

const subsCols: Column<Subscription>[] = [
  { key: "user", header: "User", render: (r) => r.user },
  { key: "plan", header: "Plan", render: (r) => r.plan },
  {
    key: "status",
    header: "Status",
    render: (r) => (
      <StatusChip
        label={r.status}
        tone={r.status === "active" ? "success" : r.status === "trialing" ? "warn" : "danger"}
      />
    )
  },
  { key: "renews", header: "Renews", render: (r) => r.renews },
  { key: "updated", header: "Updated", render: (r) => r.updated }
];

const invoiceCols: Column<Invoice>[] = [
  { key: "user", header: "User", render: (r) => r.user },
  { key: "amount", header: "Amount", render: (r) => r.amount },
  { key: "status", header: "Status", render: (r) => r.status },
  { key: "date", header: "Date", render: (r) => r.date }
];

const eventCols: Column<Event>[] = [
  { key: "id", header: "ID", render: (r) => r.id },
  { key: "type", header: "Type", render: (r) => r.type },
  { key: "created", header: "Created", render: (r) => r.created }
];

export default function AdminPaymentsPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Payments</h1>
        <div className="text-xs text-slate-400">Subscriptions, invoices, and Stripe webhook events</div>
      </div>

      <section className="space-y-2">
        <SectionHeading
          title="Subscriptions"
          subtitle="Plan, status, renewals; entitlement overrides should reconcile here."
          action={
            <button className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700">
              Refresh
            </button>
          }
        />
        <DataTable data={subs} columns={subsCols} />
      </section>

      <section className="space-y-2">
        <SectionHeading title="Invoices" subtitle="Amounts, status, and download links." />
        <DataTable data={invoices} columns={invoiceCols} />
      </section>

      <section className="space-y-2">
        <SectionHeading title="Stripe events" subtitle="Recent webhook payloads for auditing." />
        <DataTable data={events} columns={eventCols} />
      </section>
    </div>
  );
}

