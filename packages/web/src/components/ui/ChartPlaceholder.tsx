type Props = {
  title: string;
  height?: number;
};

export function ChartPlaceholder({ title, height = 240 }: Props) {
  return (
    <div
      className="flex items-center justify-center rounded border border-slate-800 bg-slate-950/60 text-slate-400"
      style={{ height }}
    >
      {title} chart placeholder
    </div>
  );
}

