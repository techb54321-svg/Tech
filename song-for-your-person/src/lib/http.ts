import "server-only";
import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const error = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

export function zodMessage(e: ZodError) {
  return e.issues[0]?.message ?? "Please check the form.";
}

/** Turns unexpected errors into a friendly message (details go to the server log). */
export function serverError(err: unknown) {
  console.error(err);
  return error("Something went wrong on our side. Please try again in a moment.", 500);
}
