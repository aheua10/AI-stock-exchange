import { z } from "zod";

export type ApiErrorShape = {
  code: string;
  message: string;
  details?: unknown;
};

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("auth_token");
}

export function setAuthToken(token: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("auth_token", token);
}

export function clearAuthToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem("auth_token");
}

export { getAuthToken };

type RequestOptions<T> = RequestInit & {
  schema?: z.ZodType<T>;
  authToken?: string;
};

export async function apiRequest<T>(path: string, options: RequestOptions<T> = {}): Promise<T> {
  const url = `${API_BASE}${path}`;
  const token = options.authToken || getAuthToken() || process.env.NEXT_PUBLIC_API_TOKEN;

  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    },
    cache: options.cache ?? "no-store",
    credentials: options.credentials ?? "include"
  });

  const maybeJson = await safeJson(res);
  if (!res.ok) {
    const parsed = parseError(maybeJson);
    throw new ApiError(res.status, parsed.code, parsed.message, parsed.details);
  }

  if (options.schema) {
    return options.schema.parse(maybeJson);
  }

  return maybeJson as T;
}

async function safeJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch (_e) {
    return null;
  }
}

function parseError(payload: unknown): ApiErrorShape {
  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    payload.error &&
    typeof (payload as any).error === "object"
  ) {
    const err = (payload as any).error;
    return {
      code: err.code ?? "UNKNOWN",
      message: err.message ?? "Request failed",
      details: err.details
    };
  }

  return { code: "UNKNOWN", message: "Request failed" };
}

