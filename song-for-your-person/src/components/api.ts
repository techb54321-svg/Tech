// Tiny helper for calling our own API routes from the browser.
export async function api<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
  return data as T;
}

export type Refusal = { refused: true; message: string };
export const isRefusal = (x: unknown): x is Refusal =>
  typeof x === "object" && x !== null && (x as Refusal).refused === true;
