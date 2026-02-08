"use client";

import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "../../src/lib/apiClient";
import { FormInput } from "../../src/components/ui/FormInput";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  confirmPassword: z.string().min(8)
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords must match",
  path: ["confirmPassword"]
});

type FormValues = z.infer<typeof schema>;

export default function SignupPage() {
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<FormValues>({
    // @ts-ignore resolver typing noise under Next build
    resolver: zodResolver(schema) as unknown as Resolver<FormValues>
  });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    setSuccess(null);
    try {
      await apiRequest("/users", {
        method: "POST",
        body: JSON.stringify({
          email: values.email,
          password: values.password
        })
      });
      setSuccess("Account created. You can now log in.");
      reset();
    } catch (err: any) {
      setError(err?.message ?? "Failed to create account");
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-6 px-4 py-10 text-slate-100">
      <div>
        <h1 className="text-3xl font-semibold">Create your account</h1>
        <p className="text-slate-400">Sign up as a trader to access strategies and orders.</p>
      </div>

      <form className="space-y-4 rounded border border-slate-800 bg-slate-950/80 p-5" onSubmit={handleSubmit(onSubmit)}>
        <FormInput label="Email" registration={register("email")} error={errors.email} type="email" />
        <FormInput label="Password" registration={register("password")} error={errors.password} type="password" />
        <FormInput
          label="Confirm password"
          registration={register("confirmPassword")}
          error={errors.confirmPassword}
          type="password"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
        >
          {isSubmitting ? "Creating..." : "Create account"}
        </button>
        {success && <div className="rounded border border-emerald-500/50 bg-emerald-900/40 px-3 py-2 text-sm text-emerald-100">{success}</div>}
        {error && <div className="rounded border border-red-500/50 bg-red-900/40 px-3 py-2 text-sm text-red-100">{error}</div>}
      </form>

      <div className="text-sm text-slate-400">
        Already have an account? Use the login flow (POST /auth/login) then refresh the app.
      </div>
    </div>
  );
}

