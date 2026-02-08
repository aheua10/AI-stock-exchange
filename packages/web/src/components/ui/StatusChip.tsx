import clsx from "clsx";

type Props = {
  label: string;
  tone?: "success" | "warn" | "danger" | "info";
};

export function StatusChip({ label, tone = "info" }: Props) {
  const styles: Record<typeof tone, string> = {
    success: "bg-emerald-900/50 text-emerald-200 border-emerald-700",
    warn: "bg-amber-900/40 text-amber-100 border-amber-700",
    danger: "bg-rose-900/50 text-rose-100 border-rose-700",
    info: "bg-slate-800 text-slate-100 border-slate-700"
  };

  return (
    <span className={clsx("rounded-full border px-2 py-1 text-xs font-semibold", styles[tone])}>
      {label}
    </span>
  );
}

