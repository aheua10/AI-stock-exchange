"use client";

import { ReactNode } from "react";

type Props = {
  title: string;
  subtitle?: ReactNode;
  action?: ReactNode;
};

export function SectionHeading({ title, subtitle, action }: Props) {
  return (
    <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
      <div>
        <div className="text-sm font-semibold uppercase tracking-wide text-slate-400">{title}</div>
        {subtitle && <div className="text-xs text-slate-500">{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}

