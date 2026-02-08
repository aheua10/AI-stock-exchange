"use client";

import { FieldError, UseFormRegisterReturn } from "react-hook-form";

type Props = {
  label: string;
  registration: UseFormRegisterReturn;
  error?: FieldError;
  type?: string;
  placeholder?: string;
};

export function FormInput({ label, registration, error, type = "text", placeholder }: Props) {
  return (
    <label className="flex flex-col gap-1 text-sm text-slate-100">
      <span className="text-slate-300">{label}</span>
      <input
        {...registration}
        type={type}
        placeholder={placeholder}
        className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-brand-400"
      />
      {error ? <span className="text-xs text-rose-300">{error.message}</span> : null}
    </label>
  );
}

