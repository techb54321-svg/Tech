// What the browser is allowed to see about an order. Keeps internal details
// (Stripe IDs, error traces, file paths) on the server.
import "server-only";
import { MAX_REGENERATIONS } from "./options";
import { MAX_GENERATION_ATTEMPTS } from "./fulfil";
import type { Order } from "./types";

export function publicOrder(o: Order) {
  return {
    id: o.id,
    status: o.status,
    request: o.request,
    lyrics: o.lyrics,
    regenerationsLeft: Math.max(0, MAX_REGENERATIONS - o.regenerations),
    canRetry: o.status === "failed" && o.generationAttempts < MAX_GENERATION_ATTEMPTS,
    shareId: o.status === "ready" ? o.shareId : null,
  };
}

export type PublicOrder = ReturnType<typeof publicOrder>;

export function publicSong(o: Order) {
  return {
    shareId: o.shareId,
    name: o.request.name,
    fromName: o.request.fromName,
    occasion: o.request.occasion === "Other" ? o.request.occasionOther : o.request.occasion,
    style: o.request.style,
    lyrics: o.lyrics,
  };
}

export type PublicSong = ReturnType<typeof publicSong>;
