import Link from "next/link";
import { ReactNode } from "react";

type HeaderProps = {
  title?: string;
  rightSlot?: ReactNode;
};

export function Header({ title = "AI Stock Exchange", rightSlot }: HeaderProps) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-slate-800 bg-slate-900/70 px-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="text-lg font-semibold text-white">
          {title}
        </Link>
      </div>
      <div className="flex items-center gap-3 text-sm text-slate-200">{rightSlot}</div>
    </header>
  );
}

