import { ReactNode } from "react";
import clsx from "clsx";

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
};

type Props<T> = {
  data: T[];
  columns: Column<T>[];
  empty?: ReactNode;
};

export function DataTable<T>({ data, columns, empty }: Props<T>) {
  if (!data.length) {
    return (
      <div className="rounded border border-slate-800 bg-slate-900 p-4 text-slate-300">
        {empty ?? "No data"}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded border border-slate-800 bg-slate-950/60">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-slate-900 text-slate-300">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-2 text-left font-semibold">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx} className="border-t border-slate-800 hover:bg-slate-900/70">
              {columns.map((col) => (
                <td key={col.key} className={clsx("px-4 py-2 text-slate-100", col.className)}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

