type Props = { title: string; description?: string; action?: React.ReactNode };

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className="rounded border border-slate-800 bg-slate-950/60 p-6 text-center text-slate-200">
      <div className="text-lg font-semibold">{title}</div>
      {description ? <div className="mt-2 text-sm text-slate-400">{description}</div> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

