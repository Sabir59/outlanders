import type { z } from "zod";

/** Every failed /api/* call answers in this shape; `fieldErrors` maps back onto the form with `setError`. */
export type ApiErrorBody = { ok: false; message: string; fieldErrors?: Record<string, string> };

/** First message per top-level field, from a failed Zod parse. */
export function fieldErrorsFrom(error: z.ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    fieldErrors[key] ??= issue.message;
  }
  return fieldErrors;
}

/** Thrown by `api/*` functions so hooks and forms get the server's message and field errors. */
export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors?: Record<string, string>;

  constructor(status: number, body: Partial<ApiErrorBody> | null) {
    super(body?.message ?? "Something went wrong on our side. Please try again in a minute.");
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = body?.fieldErrors;
  }
}
