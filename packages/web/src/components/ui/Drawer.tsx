"use client";

import clsx from "clsx";
import { ReactNode } from "react";

type Props = {
  open: boolean;
  title?: string;
  description?: ReactNode;
  width?: "md" | "lg";
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

export function Drawer({
  open,
  title,
  description,
  width = "md",
  onClose,
  children,
  footer
}: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/50">
      <div
        className={clsx(
          "flex h-full flex-col border-l border-slate-800 bg-slate-950 p-5 shadow-2xl",
          width === "md" ? "w-full max-w-xl" : "w-full max-w-2xl"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-lg font-semibold text-white">{title}</h2>}
            {description && <div className="mt-1 text-sm text-slate-300">{description}</div>}
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="mt-4 flex-1 overflow-auto pr-1 text-sm text-slate-200">{children}</div>

        {footer && <div className="mt-4 border-t border-slate-800 pt-3">{footer}</div>}
      </div>
    </div>
  );
}

