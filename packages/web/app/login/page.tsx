"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, setAuthToken, clearAuthToken } from "../../src/lib/apiClient";
import { FormInput } from "../../src/components/ui/FormInput";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

type FormValues = z.infer<typeof schema>;

function sanitizeNextPath(path: string | null): string {
  if (!path || !path.startsWith("/")) return "/app/home";
  return path;
}

function LoginContent() {
  const router = useRouter();
  const search = useSearchParams();
  const next = sanitizeNextPath(search?.get("next") || "/app/home");
  const [error, setError] = useState<string | null>(null);

  // @ts-ignore build-time resolver typing noise
  const resolver = zodResolver(schema) as unknown as Resolver<FormValues>;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver
  });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      const res: any = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(values)
      });
      const token = res?.access_token;
      if (!token) {
        throw new Error("Missing access token");
      }
      clearAuthToken();
      setAuthToken(token);
      // Force a hard navigation so session re-fetches with the new token
      window.location.href = next;
    } catch (err: any) {
      setError(err?.message ?? "Login failed");
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-6 px-4 py-10 text-slate-100">
      <div>
        <h1 className="text-3xl font-semibold">Log in</h1>
        <p className="text-slate-400">Enter your email and password to continue.</p>
      </div>

      <form
        method="post"
        className="space-y-4 rounded border border-slate-800 bg-slate-950/80 p-5"
        onSubmit={handleSubmit(onSubmit)}
      >
        <FormInput label="Email" registration={register("email")} error={errors.email} type="email" />
        <FormInput label="Password" registration={register("password")} error={errors.password} type="password" />
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
        {error && (
          <div className="rounded border border-red-500/50 bg-red-900/40 px-3 py-2 text-sm text-red-100">
            {error}
          </div>
        )}
      </form>

      <div className="text-sm text-slate-400">
        Need an account? <a className="text-brand-400 hover:underline" href="/signup">Sign up</a>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-6 text-slate-200">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}

