"use client";

import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormInput } from "../../../src/components/ui/FormInput";
import { PlanGuard } from "../../../src/components/ui/PlanGuard";
import { DataTable, Column } from "../../../src/components/ui/DataTable";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";

const orderSchema = z.object({
  symbol: z.string().min(1),
  side: z.enum(["buy", "sell"]),
  type: z.enum(["market", "limit"]),
  qty: z.coerce.number().positive(),
  limitPrice: z.coerce.number().optional(),
  tif: z.enum(["day", "gtc"]).default("day")
});

type OrderForm = z.infer<typeof orderSchema>;
type OrderRow = { id: string; symbol: string; side: string; status: string; filled: string };

const recent: OrderRow[] = [
  { id: "ord_1", symbol: "AAPL", side: "buy", status: "filled", filled: "100 @ 182.0" },
  { id: "ord_2", symbol: "MSFT", side: "sell", status: "pending", filled: "—" }
];

const cols: Column<OrderRow>[] = [
  { key: "id", header: "ID", render: (r) => r.id },
  { key: "symbol", header: "Symbol", render: (r) => r.symbol },
  { key: "side", header: "Side", render: (r) => r.side },
  { key: "status", header: "Status", render: (r) => r.status },
  { key: "filled", header: "Filled", render: (r) => r.filled }
];

export default function OrdersPage() {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<OrderForm>({
    // Next typedRoutes + resolver typing can be noisy; force expected resolver type.
    // @ts-ignore
    resolver: zodResolver(orderSchema)
  });

  const onSubmit = (data: OrderForm) => {
    console.log("submit order", data);
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Orders</h1>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-200">
          <SectionHeading title="Quote" subtitle="Symbol lookup and pricing panel." />
          <div className="mt-3 text-slate-300">Symbol lookup and pricing panel placeholder.</div>
        </div>

        <div className="lg:col-span-2 rounded border border-slate-800 bg-slate-950/60 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-semibold text-white">Order ticket</div>
              <div className="text-sm text-slate-400">Idempotency key recommended for retries.</div>
            </div>
          </div>

          <PlanGuard require="pro">
            <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
              <FormInput label="Symbol" registration={register("symbol")} error={errors.symbol} />
              <FormInput label="Side (buy/sell)" registration={register("side")} error={errors.side} />
              <FormInput label="Type (market/limit)" registration={register("type")} error={errors.type} />
              <FormInput label="Quantity" registration={register("qty")} error={errors.qty} type="number" />
              <FormInput
                label="Limit price"
                registration={register("limitPrice")}
                error={errors.limitPrice}
                type="number"
              />
              <FormInput label="Time in force (day/gtc)" registration={register("tif")} error={errors.tif} />
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="rounded bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
                >
                  Submit order
                </button>
              </div>
            </form>
          </PlanGuard>
        </div>
      </div>

      <section className="space-y-2">
        <SectionHeading title="Recent orders" subtitle="Status and fill summaries." />
        <DataTable data={recent} columns={cols} />
      </section>
    </div>
  );
}

