"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavItem } from "../config/nav";
import { useSession } from "../lib/session";
import { Role } from "../types/auth";

type Props = {
  items: NavItem[];
  role: Role;
};

export function SideNav({ items, role }: Props) {
  const pathname = usePathname();
  const { plan } = useSession();

  return (
    <nav className="w-60 border-r border-slate-800 bg-slate-950/70 p-3 text-sm">
      <div className="text-xs uppercase tracking-wide text-slate-500 mb-2">Navigation</div>
      <div className="flex flex-col gap-1">
        {items
          .filter((item) => item.roles.includes(role))
          .map((item) => {
            const active = pathname?.startsWith(item.href);
            const planBlocked =
              item.requirePlan && planLevel(plan ?? "free") < planLevel(item.requirePlan);
            return (
              <Link
                key={item.href}
                href={item.href as any}
                className={clsx(
                  "rounded px-3 py-2 text-slate-200 hover:bg-slate-800",
                  active && "bg-slate-800 text-white font-semibold",
                  planBlocked && "opacity-70"
                )}
                title={planBlocked ? `Requires ${item.requirePlan} plan` : undefined}
              >
                <span>{item.label}</span>
                {planBlocked && (
                  <span className="ml-2 text-[10px] uppercase tracking-wide text-amber-300">
                    {item.requirePlan}
                  </span>
                )}
              </Link>
            );
          })}
      </div>
    </nav>
  );
}

function planLevel(plan: "free" | "pro" | "enterprise") {
  return { free: 0, pro: 1, enterprise: 2 }[plan];
}

