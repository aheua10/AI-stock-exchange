"use client";

import { useForm } from "react-hook-form";
import { FormInput } from "../../../src/components/ui/FormInput";
import { SectionHeading } from "../../../src/components/ui/SectionHeading";

type BrokerForm = { apiKey: string; apiSecret: string };

export default function SettingsPage() {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<BrokerForm>();

  const onSubmit = (data: BrokerForm) => {
    console.log("save broker", data);
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <section className="rounded border border-slate-800 bg-slate-950/60 p-4">
        <SectionHeading title="Broker API Keys" subtitle="Used by executor for order routing." />
        <form className="mt-3 grid gap-3 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
          <FormInput label="API Key" registration={register("apiKey")} error={errors.apiKey} />
          <FormInput
            label="API Secret"
            registration={register("apiSecret")}
            error={errors.apiSecret}
            type="password"
          />
          <div className="md:col-span-2">
            <button
              className="rounded bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              type="submit"
            >
              Save
            </button>
          </div>
        </form>
      </section>

      <section className="rounded border border-slate-800 bg-slate-950/60 p-4">
        <SectionHeading title="Notifications" subtitle="Email/webhook preferences." />
        <div className="mt-2 text-sm text-slate-300 space-y-2">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="rounded border-slate-700 bg-slate-900 text-brand-500" />
            Order fills
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="rounded border-slate-700 bg-slate-900 text-brand-500" />
            Strategy run complete
          </label>
        </div>
      </section>

      <section className="rounded border border-slate-800 bg-slate-950/60 p-4">
        <SectionHeading title="Plan &amp; Usage" subtitle="Plan badge, limits, and upgrade CTA." />
        <div className="mt-2 text-sm text-slate-300">Current: pro; usage: runs 3/10, orders unlimited.</div>
        <button className="mt-3 rounded bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-500">
          Upgrade to enterprise
        </button>
      </section>

      <section className="rounded border border-slate-800 bg-slate-950/60 p-4">
        <SectionHeading title="Active sessions" subtitle="Devices and sign-in times." />
        <ul className="mt-2 divide-y divide-slate-800 text-sm text-slate-200">
          <li className="py-2 flex items-center justify-between">
            <span>Chrome · San Francisco</span>
            <span className="text-xs text-slate-400">Active now</span>
          </li>
          <li className="py-2 flex items-center justify-between">
            <span>Safari · iPhone</span>
            <span className="text-xs text-slate-400">Last seen 2h ago</span>
          </li>
        </ul>
      </section>
    </div>
  );
}

